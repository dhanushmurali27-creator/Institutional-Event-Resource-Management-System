import prisma from '../../lib/prisma';
import { Role } from '../../src/types';
import {
  validateApprovalStage,
  moveToNextStage,
  recordApprovalDecision,
} from '../../services/approvalService';
import { validateAllocation } from '../../services/allocationService';

interface ApproveEventRequest {
  eventId: string;
  userId: string;
  notesForModification?: string; // Optional notes suggesting modifications
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId, userId, notesForModification } = req.body as ApproveEventRequest;

    if (!eventId || !userId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    // Get event with all related data
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        venue: true,
        resourceRequests: true,
        approvals: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if event can be approved
    if (event.status === 'APPROVED' || event.status === 'REJECTED') {
      return res.status(400).json({
        error: `Event is already ${event.status.toLowerCase()} and cannot be modified`,
      });
    }

    // Validate approval stage
    const stageValidation = await validateApprovalStage(eventId, user.role as Role);
    if (!stageValidation.valid) {
      return res.status(403).json({ error: stageValidation.error });
    }

    // Record approval decision
    await recordApprovalDecision(eventId, user.role as Role, true, userId, undefined, notesForModification);

    // If this is the final approval (InstitutionalHead), validate allocation
    if (user.role === 'InstitutionalHead') {
      if (!event.venueId) {
        return res.status(400).json({ error: 'Venue must be assigned before final approval' });
      }

      // Validate allocation
      const allocation = await validateAllocation(
        event.venueId,
        event.participantCount,
        event.startTime,
        event.endTime,
        eventId // Exclude this event from conflict checks
      );

      if (allocation.hasConflict) {
        // Reject event with conflict reason
        await prisma.event.update({
          where: { id: eventId },
          data: {
            status: 'REJECTED',
            rejectionReason: allocation.reason,
            rejectionLevel: 'InstitutionalHead',
          },
        });

        // Record rejection in approval
        await recordApprovalDecision(
          eventId,
          'InstitutionalHead',
          false,
          userId,
          allocation.reason
        );

        return res.status(200).json({
          success: false,
          message: 'Event rejected due to allocation conflict at Institutional Head level',
          reason: allocation.reason,
          rejectionLevel: 'InstitutionalHead',
        });
      }

      // Mark as APPROVED
      const approvedEvent = await prisma.event.update({
        where: { id: eventId },
        data: {
          status: 'APPROVED',
          rejectionReason: null,
          rejectionLevel: null,
        },
        include: {
          venue: true,
          resourceRequests: true,
          approvals: true,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Event approved and allocated successfully by Institutional Head',
        status: 'APPROVED',
        event: approvedEvent,
      });
    }

    // Move to next stage for non-final approvals
    const nextStatus = await moveToNextStage(eventId);

    const updatedEvent = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        venue: true,
        resourceRequests: true,
        approvals: true,
      },
    });

    res.status(200).json({
      success: true,
      message: `Approved by ${user.role}. Event moved to ${nextStatus}`,
      status: nextStatus,
      event: updatedEvent,
      nextApprover: getNextApproverRole(nextStatus),
    });
  } catch (error) {
    console.error('Approve event error:', error);
    res.status(500).json({ error: 'Failed to approve event' });
  }
}

function getNextApproverRole(status: string): string {
  switch (status) {
    case 'PENDING_DEAN':
      return 'Dean';
    case 'PENDING_HEAD':
      return 'InstitutionalHead';
    case 'APPROVED':
      return 'Event ready for execution';
    default:
      return 'Unknown';
  }
}

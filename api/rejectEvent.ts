import prisma from '../../lib/prisma';
import { recordApprovalDecision } from '../../services/approvalService';

interface RejectEventRequest {
  eventId: string;
  userId: string;
  reason: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId, userId, reason } = req.body as RejectEventRequest;

    if (!eventId || !userId || !reason) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    // Get event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.status === 'APPROVED' || event.status === 'REJECTED') {
      return res.status(400).json({ error: `Event is already ${event.status.toLowerCase()}` });
    }

    // Record rejection
    await recordApprovalDecision(eventId, user.role as any, false, userId, reason);

    // Update event to REJECTED with rejection level
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
        rejectionLevel: user.role,
      },
    });

    res.status(200).json({
      success: true,
      message: `Event rejected by ${user.role}`,
      event: updatedEvent,
    });
  } catch (error) {
    console.error('Reject event error:', error);
    res.status(500).json({ error: 'Failed to reject event' });
  }
}

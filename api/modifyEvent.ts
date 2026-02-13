import prisma from '../../lib/prisma';

interface ModifyEventRequest {
  eventId: string;
  userId: string;
  changeDetails: Record<string, any>; // What was changed (e.g., { participantCount: 250 })
  reason: string;                      // Why it's being modified
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId, userId, changeDetails, reason } = req.body as ModifyEventRequest;

    if (!eventId || !userId || !changeDetails || !reason) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user exists and is EventCoordinator
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    if (user.role !== 'EventCoordinator') {
      return res.status(403).json({ error: 'Only Event Coordinators can modify events' });
    }

    // Get event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        approvals: true,
        modifications: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Verify user owns the event
    if (event.createdById !== userId) {
      return res.status(403).json({ error: 'You can only modify your own events' });
    }

    // Can only modify if rejected
    if (event.status !== 'REJECTED' && event.status !== 'MODIFICATION_REJECTED') {
      return res.status(400).json({
        error: 'Event can only be modified after rejection. Current status: ' + event.status,
      });
    }

    // Create modification record for audit trail
    const modification = await prisma.eventModification.create({
      data: {
        eventId,
        modifiedBy: userId,
        changeDetails: JSON.stringify(changeDetails),
        reason,
        status: 'PENDING_HOD',
      },
    });

    // Clear all previous approvals to force re-entry
    await prisma.approval.deleteMany({
      where: { eventId },
    });

    // Create fresh approval records
    await prisma.approval.create({
      data: {
        eventId,
        role: 'HOD',
        approved: null,
      },
    });

    await prisma.approval.create({
      data: {
        eventId,
        role: 'Dean',
        approved: null,
      },
    });

    await prisma.approval.create({
      data: {
        eventId,
        role: 'InstitutionalHead',
        approved: null,
      },
    });

    // Reset event status to PENDING_HOD - re-enter workflow from the beginning
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        status: 'MODIFICATION_PENDING_HOD',
        rejectionReason: null,
        rejectionLevel: null,
      },
      include: {
        approvals: true,
        modifications: true,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Event modification submitted successfully. It re-enters the approval workflow from HOD level.',
      modification,
      event: updatedEvent,
      nextApprover: 'HOD',
    });
  } catch (error) {
    console.error('Modify event error:', error);
    res.status(500).json({ error: 'Failed to modify event' });
  }
}

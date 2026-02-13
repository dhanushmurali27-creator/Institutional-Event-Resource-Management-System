import prisma from '../../lib/prisma';

interface UpdateEventStatusRequest {
  eventId: string;
  userId: string;
  status: 'RUNNING' | 'COMPLETED';
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId, userId, status } = req.body as UpdateEventStatusRequest;

    if (!eventId || !userId || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['RUNNING', 'COMPLETED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Verify user exists and is EventCoordinator
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'EventCoordinator') {
      return res.status(403).json({ error: 'Only EventCoordinator can update event status' });
    }

    // Get event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Can only update own events
    if (event.createdById !== userId) {
      return res.status(403).json({ error: 'Can only update own events' });
    }

    if (event.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Event must be APPROVED to start or complete' });
    }

    // Update event status
    const updated = await prisma.event.update({
      where: { id: eventId },
      data: { status },
    });

    // If completed, release venue
    if (status === 'COMPLETED' && event.venueId) {
      // Venue is automatically available for future bookings
      // (we don't need to do anything, it's just released by time passing)
    }

    res.status(200).json({
      success: true,
      message: `Event status updated to ${status}`,
      event: updated,
    });
  } catch (error) {
    console.error('Update event status error:', error);
    res.status(500).json({ error: 'Failed to update event status' });
  }
}

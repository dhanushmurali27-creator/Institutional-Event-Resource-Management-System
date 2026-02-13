import prisma from '../../lib/prisma';

interface ManageVenueRequest {
  action: 'add' | 'update' | 'delete' | 'toggle_maintenance';
  venueId?: string;
  name?: string;
  capacity?: number;
  userId: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { action, venueId, name, capacity, userId } = req.body as ManageVenueRequest;

    if (!userId || !action) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user is AdminITC
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'AdminITC') {
      return res.status(403).json({ error: 'Only AdminITC can manage venues' });
    }

    switch (action) {
      case 'add': {
        if (!name || !capacity) {
          return res.status(400).json({ error: 'name and capacity are required' });
        }

        const venue = await prisma.venue.create({
          data: {
            name,
            capacity,
            isUnderMaintenance: false,
          },
        });

        return res.status(201).json({
          success: true,
          message: 'Venue added successfully',
          venue,
        });
      }

      case 'update': {
        if (!venueId || !name || !capacity) {
          return res.status(400).json({ error: 'venueId, name, and capacity are required' });
        }

        const venue = await prisma.venue.update({
          where: { id: venueId },
          data: {
            name,
            capacity,
          },
        });

        return res.status(200).json({
          success: true,
          message: 'Venue updated successfully',
          venue,
        });
      }

      case 'delete': {
        if (!venueId) {
          return res.status(400).json({ error: 'venueId is required' });
        }

        // Check if venue has active events
        const activeEvents = await prisma.event.findMany({
          where: {
            venueId,
            status: {
              in: ['APPROVED', 'RUNNING'],
            },
          },
        });

        if (activeEvents.length > 0) {
          return res.status(400).json({
            error: 'Cannot delete venue with active events',
          });
        }

        await prisma.venue.delete({
          where: { id: venueId },
        });

        return res.status(200).json({
          success: true,
          message: 'Venue deleted successfully',
        });
      }

      case 'toggle_maintenance': {
        if (!venueId) {
          return res.status(400).json({ error: 'venueId is required' });
        }

        const venue = await prisma.venue.findUnique({
          where: { id: venueId },
        });

        if (!venue) {
          return res.status(404).json({ error: 'Venue not found' });
        }

        const updated = await prisma.venue.update({
          where: { id: venueId },
          data: {
            isUnderMaintenance: !venue.isUnderMaintenance,
          },
        });

        return res.status(200).json({
          success: true,
          message: `Venue maintenance toggled to ${updated.isUnderMaintenance}`,
          venue: updated,
        });
      }

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    console.error('Manage venue error:', error);
    res.status(500).json({ error: 'Failed to manage venue' });
  }
}

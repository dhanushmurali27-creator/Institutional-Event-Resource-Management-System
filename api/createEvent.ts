import prisma from '../../lib/prisma';
import { Role, EventStatus } from '../../src/types';

interface ResourceRequestData {
  resourceType: string;  // "food", "equipment", "facility", "itc_support", "hostel"
  resourceName: string;  // Specific resource name
  isMandatory: boolean;  // Is this resource mandatory?
  quantity?: number;
}

interface CreateEventRequest {
  title: string;
  description?: string;
  department: string;
  participantCount: number;
  venueId: string;
  venueType?: string;
  location?: string;
  startTime: string;
  endTime: string;
  userId: string;
  resourceRequests?: ResourceRequestData[]; // Array of resource requests
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      title,
      description,
      department,
      participantCount,
      venueId,
      venueType,
      location,
      startTime,
      endTime,
      userId,
      resourceRequests = [],
    } = req.body as CreateEventRequest;

    // Validate input
    if (!title || !department || !participantCount || !venueId || !startTime || !endTime || !userId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user exists and is EventCoordinator
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'EventCoordinator') {
      return res.status(403).json({ error: 'Only EventCoordinator can create events' });
    }

    // Verify venue exists
    const venue = await prisma.venue.findUnique({
      where: { id: venueId },
    });

    if (!venue) {
      return res.status(400).json({ error: 'Venue not found' });
    }

    // Validate participant count against venue capacity
    if (participantCount > venue.capacity) {
      return res.status(400).json({
        error: `Participant count (${participantCount}) exceeds venue capacity (${venue.capacity})`,
      });
    }

    // Calculate duration
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMinutes = Math.round((end.getTime() - start.getTime()) / (1000 * 60));

    if (durationMinutes <= 0) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // Create event with resource requests
    const event = await prisma.event.create({
      data: {
        title,
        description,
        department,
        participantCount,
        venueId,
        venueType,
        location,
        startTime: start,
        endTime: end,
        durationMinutes,
        status: 'PENDING_HOD' as EventStatus,
        createdById: userId,
        // Create resource requests if provided
        resourceRequests: {
          create: resourceRequests.map((req) => ({
            resourceType: req.resourceType,
            resourceName: req.resourceName,
            isMandatory: req.isMandatory,
            quantity: req.quantity || 1,
            status: 'PENDING',
          })),
        },
      },
      include: {
        venue: true,
        resourceRequests: true,
      },
    });

    // Create initial approval records for HOD, Dean, and InstitutionalHead
    await prisma.approval.create({
      data: {
        eventId: event.id,
        role: 'HOD',
        approved: null,
      },
    });

    await prisma.approval.create({
      data: {
        eventId: event.id,
        role: 'Dean',
        approved: null,
      },
    });

    await prisma.approval.create({
      data: {
        eventId: event.id,
        role: 'InstitutionalHead',
        approved: null,
      },
    });

    res.status(201).json({
      success: true,
      event,
      message: 'Event created successfully. Awaiting HOD approval.',
      resourceRequests: event.resourceRequests,
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
}

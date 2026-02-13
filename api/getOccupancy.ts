import prisma from '../lib/prisma';

interface GetOccupancyQuery {
  userId?: string;
  department?: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = req.query as GetOccupancyQuery;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    // Build occupancy query based on role visibility
    let where: any = {
      status: { in: ['APPROVED', 'RUNNING', 'COMPLETED'] }, // Show scheduled and running events
    };

    // Strict role-based visibility for occupancy
    switch (user.role) {
      case 'EventCoordinator':
        // Can only see their own events' occupancy
        where.createdById = userId;
        break;

      case 'HOD':
        // Can see occupancy for events in their department
        where.department = user.department;
        break;

      case 'Dean':
        // Can see occupancy for events in their school (all departments in school)
        // This would need a school field or department mapping
        // For now, including logic for multiple departments
        break;

      case 'InstitutionalHead':
        // Can see occupancy for ALL events
        break;

      case 'AdminITC':
        // Can see ALL occupancy data
        break;
    }

    // Get events with venue information
    const events = await prisma.event.findMany({
      where,
      include: {
        venue: true,
        createdBy: true,
        resourceRequests: true,
        resourceAllocations: {
          include: {
            resource: true,
          },
        },
      },
    });

    // Get all resources for full inventory
    const resources = await prisma.resource.findMany();

    // Format venue occupancy
    const venueOccupancy = events.reduce((acc: any, event: any) => {
      if (!event.venue) return acc;

      const key = event.venue.id;
      if (!acc[key]) {
        acc[key] = {
          venueId: event.venue.id,
          venueName: event.venue.name,
          capacity: event.venue.capacity,
          isUnderMaintenance: event.venue.isUnderMaintenance,
          occupiedBy: [],
          totalParticipants: 0,
          availableCapacity: event.venue.capacity,
        };
      }

      acc[key].occupiedBy.push({
        eventId: event.id,
        title: event.title,
        department: event.department,
        participantCount: event.participantCount,
        startTime: event.startTime,
        endTime: event.endTime,
        status: event.status,
        createdBy: event.createdBy.name,
      });

      acc[key].totalParticipants += event.participantCount;
      acc[key].availableCapacity = acc[key].capacity - acc[key].totalParticipants;

      return acc;
    }, {});

    // Format resource occupancy
    const resourceOccupancy = resources.map((resource: any) => {
      const allocated = events.reduce((total: number, event: any) => {
        const eventAllocation = event.resourceAllocations.find((ra: any) => ra.resourceId === resource.id);
        return total + (eventAllocation?.quantity || 0);
      }, 0);

      return {
        resourceId: resource.id,
        resourceName: resource.name,
        type: resource.type,
        totalCapacity: resource.totalCapacity,
        currentlyAllocated: allocated,
        availableCapacity: resource.totalCapacity - allocated,
        isUnderMaintenance: resource.isUnderMaintenance,
      };
    });

    res.status(200).json({
      success: true,
      userRole: user.role,
      userDepartment: user.department,
      venueOccupancy: Object.values(venueOccupancy),
      resourceOccupancy,
      eventCount: events.length,
      message: `Occupancy visible at ${user.role} level`,
    });
  } catch (error) {
    console.error('Error fetching occupancy:', error);
    res.status(500).json({ error: 'Failed to fetch occupancy data' });
  }
}

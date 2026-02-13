import prisma from '../../lib/prisma';
import { Role } from '../../src/types';

interface GetEventsQuery {
  userId?: string;
  role?: string;
  status?: string;
  department?: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, status } = req.query as GetEventsQuery;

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

    let where: any = {};

    // Build query based on role - STRICT role-based visibility
    switch (user.role) {
      case 'EventCoordinator':
        // Show ONLY own events
        where.createdById = userId;
        break;

      case 'HOD':
        // Show ONLY department events in their current approval stage or later
        where.department = user.department;
        // HOD can see events in their queue (PENDING_HOD) and approved events they've seen
        where.OR = [
          { status: 'PENDING_HOD' },
          { status: 'PENDING_DEAN' },
          { status: 'PENDING_HEAD' },
          { status: 'APPROVED' },
          { status: 'REJECTED' },
          { status: 'RUNNING' },
          { status: 'COMPLETED' },
          { status: 'MODIFICATION_PENDING_HOD' },
        ];
        break;

      case 'Dean':
        // Show events in PENDING_DEAN status (their queue) - can see multiple departments
        // Plus any already-approved events in their school
        where.OR = [
          { status: 'PENDING_DEAN' },
          { status: 'PENDING_HEAD' },
          { status: 'APPROVED' },
          { status: 'REJECTED' },
          { status: 'RUNNING' },
          { status: 'COMPLETED' },
        ];
        break;

      case 'InstitutionalHead':
        // Show events in PENDING_HEAD status (their queue) + all other statuses
        where.OR = [
          { status: 'PENDING_HEAD' },
          { status: 'APPROVED' },
          { status: 'REJECTED' },
          { status: 'RUNNING' },
          { status: 'COMPLETED' },
        ];
        break;

      case 'AdminITC':
        // Show ALL events (no filter)
        break;
    }

    // Apply status filter if provided (overrides the default)
    if (status) {
      where = { ...where, status };
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        venue: true,
        createdBy: true,
        resourceRequests: true,
        approvals: true,
        modifications: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      count: events.length,
      userRole: user.role,
      userDepartment: user.department,
      events,
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
}

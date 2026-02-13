import prisma from '../../lib/prisma';
import { Role } from '../../src/types';

const SEED_DATA = {
  venues: [
    { name: 'Main Auditorium', capacity: 500, isUnderMaintenance: false },
    { name: 'Seminar Hall A', capacity: 100, isUnderMaintenance: false },
    { name: 'Seminar Hall B', capacity: 80, isUnderMaintenance: false },
    { name: 'Conference Room', capacity: 30, isUnderMaintenance: false },
    { name: 'Amphitheater', capacity: 200, isUnderMaintenance: true },
  ],
  users: [
    {
      name: 'John Coordinator',
      role: 'EventCoordinator' as Role,
      department: 'Student Affairs',
    },
    { name: 'Dr. Rajesh HOD', role: 'HOD' as Role, department: 'Computer Science' },
    { name: 'Dr. Priya Dean', role: 'Dean' as Role, department: 'Engineering' },
    {
      name: 'Prof. Vikram Head',
      role: 'InstitutionalHead' as Role,
      department: 'Administration',
    },
    { name: 'Admin ITC', role: 'AdminITC' as Role, department: 'IT' },
  ],
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Clear existing data
    await prisma.approval.deleteMany({});
    await prisma.event.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.venue.deleteMany({});

    // Seed venues
    const venues = await Promise.all(
      SEED_DATA.venues.map((venue) =>
        prisma.venue.create({
          data: venue,
        })
      )
    );

    // Seed users
    const users = await Promise.all(
      SEED_DATA.users.map((user) =>
        prisma.user.create({
          data: user,
        })
      )
    );

    res.status(200).json({
      message: 'Database seeded successfully',
      venues: venues.length,
      users: users.length,
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ error: 'Failed to seed database' });
  }
}

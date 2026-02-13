import prisma from '../lib/prisma';
import { ConflictExplanation } from '../src/types';

export async function checkMaintenance(venueId: string): Promise<boolean> {
  const venue = await prisma.venue.findUnique({
    where: { id: venueId },
  });
  return venue?.isUnderMaintenance || false;
}

export async function checkCapacity(
  venueId: string,
  participantCount: number
): Promise<boolean> {
  const venue = await prisma.venue.findUnique({
    where: { id: venueId },
  });
  if (!venue) return false;
  return participantCount <= venue.capacity;
}

export async function checkTimeConflict(
  venueId: string,
  startTime: Date,
  endTime: Date,
  excludeEventId?: string
): Promise<boolean> {
  const conflicts = await prisma.event.findMany({
    where: {
      venueId,
      status: {
        in: ['APPROVED', 'RUNNING'],
      },
      AND: [
        {
          startTime: {
            lt: endTime,
          },
        },
        {
          endTime: {
            gt: startTime,
          },
        },
      ],
      ...(excludeEventId && { id: { not: excludeEventId } }),
    },
  });
  return conflicts.length > 0;
}

export async function validateAllocation(
  venueId: string,
  participantCount: number,
  startTime: Date,
  endTime: Date,
  excludeEventId?: string
): Promise<ConflictExplanation> {
  // Check maintenance
  const isUnderMaintenance = await checkMaintenance(venueId);
  if (isUnderMaintenance) {
    return {
      hasConflict: true,
      reason: 'Venue under maintenance',
    };
  }

  // Check capacity
  const capacityOk = await checkCapacity(venueId, participantCount);
  if (!capacityOk) {
    return {
      hasConflict: true,
      reason: 'Participant count exceeds venue capacity',
    };
  }

  // Check time conflict
  const timeConflict = await checkTimeConflict(venueId, startTime, endTime, excludeEventId);
  if (timeConflict) {
    return {
      hasConflict: true,
      reason: 'Venue already booked during selected time',
    };
  }

  return {
    hasConflict: false,
  };
}

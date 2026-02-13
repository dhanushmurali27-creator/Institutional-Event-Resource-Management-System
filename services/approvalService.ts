import prisma from '../lib/prisma';
import { EventStatus, Role } from '../src/types';

const APPROVAL_FLOW: Record<Role, EventStatus | null> = {
  EventCoordinator: 'PENDING_HOD',
  HOD: 'PENDING_DEAN',
  Dean: 'PENDING_HEAD',
  InstitutionalHead: 'APPROVED',
  AdminITC: null,
};

const NEXT_STAGE: Record<EventStatus, EventStatus | null> = {
  PENDING_HOD: 'PENDING_DEAN',
  PENDING_DEAN: 'PENDING_HEAD',
  PENDING_HEAD: 'APPROVED',
  APPROVED: 'APPROVED',
  REJECTED: null,
  RUNNING: null,
  COMPLETED: null,
  MODIFICATION_PENDING_HOD: 'PENDING_DEAN',
  MODIFICATION_REJECTED: null,
};

export async function validateApprovalStage(
  eventId: string,
  userRole: Role
): Promise<{ valid: boolean; error?: string }> {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      approvals: true,
    },
  });

  if (!event) {
    return { valid: false, error: 'Event not found' };
  }

  if (event.status === 'APPROVED' || event.status === 'REJECTED') {
    return { valid: false, error: `Event is already ${event.status.toLowerCase()}` };
  }

  // Determine who should approve at current stage
  const currentRole = getCurrentApprovalRole(event.status);
  if (currentRole !== userRole) {
    return {
      valid: false,
      error: `Only ${currentRole} can approve at this stage`,
    };
  }

  return { valid: true };
}

export function getCurrentApprovalRole(status: EventStatus): Role | null {
  const roleMap: Record<EventStatus, Role | null> = {
    PENDING_HOD: 'HOD',
    PENDING_DEAN: 'Dean',
    PENDING_HEAD: 'InstitutionalHead',
    APPROVED: null,
    REJECTED: null,
    RUNNING: null,
    COMPLETED: null,
    MODIFICATION_PENDING_HOD: 'HOD',
    MODIFICATION_REJECTED: null,
  };
  return roleMap[status];
}

export async function moveToNextStage(eventId: string): Promise<EventStatus> {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) throw new Error('Event not found');

  const nextStatus = NEXT_STAGE[event.status as EventStatus];
  if (!nextStatus) throw new Error('Cannot move forward from this status');

  const updated = await prisma.event.update({
    where: { id: eventId },
    data: { status: nextStatus as EventStatus },
  });

  return updated.status;
}

export async function restartWorkflowOnModification(eventId: string): Promise<void> {
  await prisma.event.update({
    where: { id: eventId },
    data: { status: 'PENDING_HOD' },
  });

  // Clear all approvals
  await prisma.approval.deleteMany({
    where: { eventId },
  });
}

export async function recordApprovalDecision(
  eventId: string,
  role: Role,
  approved: boolean,
  approvedBy?: string,
  reason?: string,
  notesForModification?: string
): Promise<void> {
  await prisma.approval.upsert({
    where: { eventId_role: { eventId, role } },
    create: {
      eventId,
      role,
      approved,
      approvedBy,
      reason,
      notesForModification,
    },
    update: {
      approved,
      approvedBy,
      reason,
      notesForModification,
    },
  });
}

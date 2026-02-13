import { EventStatus } from '../types';

export function getStatusColor(status: EventStatus): string {
  const colors: Record<EventStatus, string> = {
    PENDING_HOD: 'bg-yellow-100 text-yellow-800',
    PENDING_DEAN: 'bg-yellow-100 text-yellow-800',
    PENDING_HEAD: 'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-green-100 text-green-800',
    RUNNING: 'bg-blue-100 text-blue-800',
    REJECTED: 'bg-red-100 text-red-800',
    COMPLETED: 'bg-gray-100 text-gray-800',
  };
  return colors[status];
}

export function getStatusLabel(status: EventStatus): string {
  const labels: Record<EventStatus, string> = {
    PENDING_HOD: 'Awaiting HOD',
    PENDING_DEAN: 'Awaiting Dean',
    PENDING_HEAD: 'Awaiting Head',
    APPROVED: 'Approved',
    RUNNING: 'Running',
    REJECTED: 'Rejected',
    COMPLETED: 'Completed',
  };
  return labels[status];
}

export function isPendingApproval(status: EventStatus): boolean {
  return ['PENDING_HOD', 'PENDING_DEAN', 'PENDING_HEAD'].includes(status);
}

export function canApprove(userRole: string, status: EventStatus): boolean {
  const approvalMap: Record<EventStatus, string> = {
    PENDING_HOD: 'HOD',
    PENDING_DEAN: 'Dean',
    PENDING_HEAD: 'InstitutionalHead',
    APPROVED: '',
    RUNNING: '',
    REJECTED: '',
    COMPLETED: '',
  };
  return approvalMap[status] === userRole;
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString();
}

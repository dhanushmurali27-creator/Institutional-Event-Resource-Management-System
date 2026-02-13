export type Role = 'EventCoordinator' | 'HOD' | 'Dean' | 'InstitutionalHead' | 'AdminITC';
export type EventStatus = 'PENDING_HOD' | 'PENDING_DEAN' | 'PENDING_HEAD' | 'APPROVED' | 'REJECTED' | 'RUNNING' | 'COMPLETED' | 'MODIFICATION_PENDING_HOD' | 'MODIFICATION_REJECTED';
export type ResourceType = 'food' | 'equipment' | 'facility' | 'itc_support' | 'hostel';

export interface User {
  id: string;
  name: string;
  role: Role;
  department: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Venue {
  id: string;
  name: string;
  capacity: number;
  isUnderMaintenance: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  department: string;
  participantCount: number;
  venueId: string | null;
  venueType?: string | null;
  location?: string | null;
  startTime: Date;
  endTime: Date;
  durationMinutes?: number | null;
  status: EventStatus;
  rejectionReason: string | null;
  rejectionLevel?: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventWithVenue extends Event {
  venue: Venue | null;
}

export interface ResourceRequest {
  id: string;
  eventId: string;
  resourceType: ResourceType;
  resourceName: string;
  isMandatory: boolean;
  quantity: number;
  status: 'PENDING' | 'ALLOCATED' | 'REJECTED' | 'RELEASED';
  createdAt: Date;
  updatedAt: Date;
}

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  description?: string;
  totalCapacity: number;
  currentlyAllocated: number;
  isUnderMaintenance: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResourceAllocation {
  id: string;
  eventId: string;
  resourceId: string;
  quantity: number;
  status: 'ALLOCATED' | 'RELEASED' | 'FAILED' | 'REALLOCATED';
  allocatedAt: Date;
  releasedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventModification {
  id: string;
  eventId: string;
  modifiedBy: string;
  changeDetails: string;
  status: 'PENDING_HOD' | 'PENDING_DEAN' | 'PENDING_HEAD' | 'APPROVED' | 'REJECTED';
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Approval {
  id: string;
  eventId: string;
  role: Role;
  approved: boolean | null;
  reason: string | null;
  notesForModification?: string | null;
  approvedBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthContext {
  user: User | null;
  isLoading: boolean;
}

export interface AllocationResult {
  success: boolean;
  message?: string;
  error?: string;
}

export interface ConflictExplanation {
  hasConflict: boolean;
  reason?: string;
}

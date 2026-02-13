# Role-Based Operations and Responsibilities

## Overview
This document details the scope of operations, permissions, and responsibilities for each role in the Institutional Event Resource Management System (IERM).

---

## 1. Event Coordinator

### Primary Responsibilities
- **Initiate Events**: Submit event requests with complete details
- **Request Resources**: Specify mandatory and optional resources
- **Manage Event Lifecycle**: Mark events as running/completed
- **Modify Rejected Events**: Resubmit after rejection with modifications

### Event Submission Requirements
When initiating an event, Event Coordinators must specify:
- **Event Details**:
  - Title and description
  - Department
  - Expected participant count
  - Required venue type/specifications
  
- **Schedule**:
  - Start date and time
  - End date and time
  - Duration
  
- **Resource Requests**:
  - **Mandatory Resources**:
    - Venue (with capacity/type requirements)
    - Basic facilities (tables, sockets)
  - **Optional Resources**:
    - Food and catering
    - Equipment (microphone, speakers, projector, smart TV, laptops)
    - ITC support (network, technical support)
    - Hostel accommodation (if needed)

### Approval Workflow
1. **Submits** event → Status: `PENDING_HOD`
2. **Receives feedback** from HOD if rejected
3. **Modifies and resubmits** → Re-enters at `PENDING_HOD`
4. **Cannot skip levels** → Always respects approval chain
5. **Receives final approval** → Status: `APPROVED`

### Permissions
✅ **Can**:
- View their own events and allocated resources
- Create new event requests
- Submit resource requests for their events
- Modify rejected events
- Start events (change status to `RUNNING`)
- Complete events and release resources (change status to `COMPLETED`)
- View resources allocated to their events

❌ **Cannot**:
- View other coordinators' events
- View global venue occupancy
- Override institutional capacity limits
- Bypass approval workflow
- Modify events in APPROVED, RUNNING, or COMPLETED states
- Request resources for rejected events without modification
- Approve other events

### Rejection Handling
- **If Rejected at any level**: Event marked with:
  - `status: REJECTED`
  - `rejectionReason`: Detailed explanation
  - `rejectionLevel`: Role that rejected (HOD/Dean/InstitutionalHead)
  
- **Modification Process**:
  - Event Coordinator modifies the event
  - Creates modification record with change details
  - Event status changes to `MODIFICATION_PENDING_HOD`
  - **ALL PREVIOUS APPROVALS CLEARED** - must re-enter workflow
  - No partial resource commitment during rejection period

### Resource Allocation During Approval
- **During Workflow**: No resources allocated until `APPROVED`
- **Upon Approval**: Resources allocated sequentially as event moves through stages
- **On Final Approval**: Complete validation occurs:
  - Venue capacity check
  - Time conflict detection
  - Resource availability verification
  - If conflict detected → Event rejected with explicit reason

---

## 2. Head of Department (HOD)

### Primary Responsibilities
- **First-Level Review**: Review Event Coordinator requests from their department
- **Departmental Feasibility**: Ensure departmental budget and resource alignment
- **Conflict Resolution**: Address department-level conflicts
- **Approval/Rejection**: Approve or request modifications

### Approval Authority
- **Can Approve**: Events after feasibility check
- **Can Reject**: Events with detailed rejection reason
- **Can Request Modifications**: Ask for changes (sent back to coordinator)
- **Cannot Override**: Cannot exceed institutional constraints

### Visibility
- **Can See**:
  - All events from their department
  - Venue occupancy **only for events in their department**
  - Resources allocated to departmental events
  - Approval status of departmental events
  
- **Cannot See**:
  - Events from other departments
  - Global institutional occupancy
  - Other departments' resource allocations

### Workflow
1. **Receives** event from Event Coordinator → Status: `PENDING_HOD`
2. **Reviews** feasibility and resources
3. **Options**:
   - ✅ Approve → Status: `PENDING_DEAN`
   - ❌ Reject → Status: `REJECTED` (Event Coordinator can modify)
   - 📝 Request Modification → Event sent back to coordinator
4. **Cannot skip**: Event must proceed to Dean after approval

### Permissions
✅ **Can**:
- View all events from their department
- Approve/reject departmental events
- Request modifications from Event Coordinators
- View venue occupancy for their department
- View resource requests and allocations for their department
- See rejection reasons and modify notes

❌ **Cannot**:
- View events from other departments
- Approve events from other departments
- Override capacity limits
- Directly modify events
- Allocate resources themselves

---

## 3. Dean of School

### Primary Responsibilities
- **Cross-Department Review**: Review HOD-approved requests
- **Conflict Resolution**: Resolve conflicts between departments
- **Priority Adjustment**: Adjust event priorities when competing
- **School-Level Feasibility**: Ensure school-wide alignment

### Approval Authority
- **Can Approve**: Hoisting to final stage after HOD approval
- **Can Reject**: Send back to HOD with modifications needed
- **Cannot Override**: Cannot exceed physical or institutional constraints

### Visibility
- **Can See**:
  - All approved events from their school/departments
  - Venue occupancy **across all departments in the school**
  - Resources allocated across the school
  - Competing events for same resources
  
- **Cannot See**:
  - Events from other schools/institutions
  - Institutional-level occupancy
  - Admin resource management operations

### Workflow
1. **Receives** event from HOD → Status: `PENDING_DEAN`
2. **Reviews** for cross-department feasibility
3. **Options**:
   - ✅ Approve → Status: `PENDING_HEAD`
   - ❌ Reject → Status: `REJECTED` (Goes back to HOD/Coordinator)
4. **Resolves**: Priority conflicts between departments
5. **Cannot Approve**: Sends to Institutional Head for final approval

### Permissions
✅ **Can**:
- View events from all departments in their school
- Approve/reject school-level events
- View school-wide venue occupancy
- Resolve cross-department conflicts
- Request modifications

❌ **Cannot**:
- Override hard capacity limits
- View institutional-level operations
- Approve without full HOD approval
- Manage resources directly

---

## 4. Institutional Head

### Primary Responsibilities
- **Final Approval Authority**: Last approval stage
- **Institution-Wide Oversight**: Ensure institutional fairness
- **Capacity Enforcement**: Final check on all constraints
- **Override Authority**: Can adjust priorities (but not hard limits)

### Final Approval Process
- **When Approving**:
  1. Validates venue allocation
  2. Checks all resource availability
  3. Verifies no hard capacity violations
  4. Confirms no scheduling conflicts
  5. If valid → Status: `APPROVED`
  6. If conflict → Status: `REJECTED` with explicit reason

- **Allocation Validation**:
  - Venue must be assigned
  - Venue capacity must accommodate participants
  - Time slots must not conflict with other approved events
  - All mandatory resources must be available
  - If any conflict → Automatic rejection

### Visibility
- **Can See**:
  - ALL events across the institution
  - Institution-wide venue occupancy
  - Complete resource allocation state
  - All resource availability
  - Priority information from Dean

- **Cannot See**:
  - System administration operations
  - Admin resource creation/deletion

### Workflow
1. **Receives** event from Dean → Status: `PENDING_HEAD`
2. **Performs** final allocation validation
3. **Options**:
   - ✅ Approve if valid → Status: `APPROVED`
   - ❌ Reject if conflict → Status: `REJECTED`
4. **Final Authority**: No further appeals

### Permissions
✅ **Can**:
- View all institution-wide events
- See complete venue occupancy across institution
- View all resource allocations
- Approve final event allocation
- Reject with detailed conflict explanation
- Adjust priorities between competing events
- View all approval history

❌ **Cannot**:
- Override hard capacity limits (e.g., venue capacity)
- Allocate resources directly
- Modify events
- Delete events
- Manage system resources/admin functions

---

## 5. Admin / ITC Team

### Primary Responsibilities
- **System Resource Management**: Manage all system-level resources
- **Venue Management**: Add, update, delete venues
- **Equipment Management**: Manage equipment availability
- **Occupancy Maintenance**: Update occupancy state based on events
- **Resource Allocation**: Record resource allocations
- **Maintenance Updates**: Flag resources under maintenance

### Resource Types Managed

#### Venues
- Add new venues with capacity
- Update capacity
- Mark as under maintenance
- Toggle availability
- Remove venues

#### Equipment
- Microphones
- Speakers
- Projectors
- Smart TVs
- Laptops
- Other technical equipment

#### Facilities
- Tables
- Sockets/Power outlets
- BYOD (Bring Your Own Device) support
- Seating arrangements

#### Services
- ITC support hours
- Technical assistance
- Network connectivity
- Online support availability

#### Accommodation
- Hostel room availability
- Capacity per hostel
- Maintenance status

### Occupancy State Management
- **Records Allocation**: When event approved → allocate resources
- **Updates Availability**: Tracks current vs. total capacity
- **Handles Failures**: If resource fails → trigger reallocation
- **Records Release**: When event ends → release resources
- **Maintenance Tracking**: Flag unavailable resources with reasons

### Workflow for Resource Operations

#### Adding Resource
```
Admin → POST /api/manageResource
{
  action: "create",
  name: "Main Auditorium",
  type: "venue",
  totalCapacity: 500,
  description: "Large venue for conferences"
}
```

#### Toggling Maintenance
```
Admin → POST /api/manageResource
{
  action: "toggle_maintenance",
  resourceId: "resource123"
}
```

#### Viewing Occupancy
```
Admin → GET /api/getOccupancy
Response: All events and resource allocations institution-wide
```

### Permissions
✅ **Can**:
- Create, read, update, delete resources
- Mark resources under maintenance
- View complete occupancy state
- See all resource allocations
- Manage equipment inventory
- Update facility availability
- Record resource failures and reallocations
- View event resource requests

❌ **Cannot**:
- Approve or reject events
- Modify event details
- Override approval decisions
- Delete events
- Make policy changes
- Override capacity constraints (only Admin can set them)

---

## Approval Workflow Summary

```
┌─────────────────────────────────────────────────────┐
│ Event Coordinator Creates Event                      │
│ Status: PENDING_HOD                                 │
└────────────┬────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────┐
│ HOD Reviews (Department Level)                       │
│ ✓ Approve → PENDING_DEAN                           │
│ ✗ Reject → REJECTED (Coordinator modifies)          │
│ 📝 Modify Request                                   │
└────────────┬────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────┐
│ Dean Reviews (School Level)                          │
│ ✓ Approve → PENDING_HEAD                           │
│ ✗ Reject → REJECTED (Back to HOD/Coordinator)       │
│ 📝 Modify Request                                   │
└────────────┬────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────┐
│ Institutional Head Final Approval                    │
│ (WITH ALLOCATION VALIDATION)                        │
│ ✓ Approve & Allocate → APPROVED                    │
│ ✗ Reject (Conflict) → REJECTED with Reason         │
└────────────┬────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────┐
│ Event Coordinator Executes                           │
│ RUNNING → Mark event as started                     │
│ COMPLETED → Mark done & release resources           │
└─────────────────────────────────────────────────────┘
```

## Modification Workflow

```
┌──────────────────────────────────┐
│ Event REJECTED at any level       │
│ rejectionLevel: HOD/Dean/Head     │
│ rejectionReason: Explicit reason  │
└────────────┬─────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ Event Coordinator Modifies        │
│ Creates EventModification record  │
│ Specifies changes                │
└────────────┬─────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ ALL APPROVALS CLEARED            │
│ Status: MODIFICATION_PENDING_HOD  │
│ Re-enters workflow from HOD       │
└────────────┬─────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ Approval Chain Repeats           │
│ HOD → Dean → Institutional Head  │
│ Fresh validation for all stages  │
└──────────────────────────────────┘
```

---

## Constraints and Rules

### Hard Constraints (Cannot be overridden)
- ❌ **Venue Capacity**: No event can exceed venue capacity
- ❌ **Time Conflicts**: No overlapping events in same venue
- ❌ **Resource Limits**: Total allocations cannot exceed available quantity
- ❌ **Maintenance**: Resources under maintenance cannot be allocated

### Soft Constraints (Can be adjusted by Dean/Institutional Head)
- ✓ **Event Priority**: Can be adjusted for competing events
- ✓ **Resource Preferences**: Can suggest alternatives
- ✓ **Scheduling**: Can be adjusted with stakeholder approval

### Workflow Rules
1. **No Level Skipping**: All events must flow through complete chain
2. **Complete Information**: All required details must be provided at submission
3. **No Partial Commitment**: Resources allocated only after full approval
4. **Transparent Rejections**: All rejections must include explicit reasons
5. **Modification Re-entry**: Modified events must restart from HOD
6. **Clear Ownership**: Only event creator can modify their events

---

## Visibility Matrix

| Role | Own Events | Dept Events | School Events | Institution Events | Occupancy | Resources |
|------|-----------|------------|---------------|-------------------|-----------|-----------|
| **EventCoordinator** | ✓ | ✗ | ✗ | ✗ | Their only | Their only |
| **HOD** | ✓ | ✓ | ✗ | ✗ | Department | Department |
| **Dean** | ✓ | ✓ | ✓ | ✗ | School | School |
| **InstitutionalHead** | ✓ | ✓ | ✓ | ✓ | All | All |
| **AdminITC** | View only | View only | View only | ✓ | ✓ All | ✓ Manage |

---

## Implementation Checklist

- [x] Event model includes all required fields
- [x] ResourceRequest model for resource tracking
- [x] ResourceAllocation model for occupancy tracking
- [x] EventModification model for change history
- [x] Rejection level tracking in Event model
- [x] Approval notes for modifications in Approval model
- [x] API endpoints for resource requests
- [x] API endpoint for event modification
- [x] API endpoint for occupancy queries (role-based)
- [x] API endpoint for admin resource management
- [x] Enhanced approval workflow with allocation validation
- [x] Rejection reason recording with level tracking
- [x] Modification re-entry workflow
- [x] Visibility controls by role
- [x] Hard constraint enforcement

---

## Testing Scenarios

### Test 1: Complete Approval Flow
1. **EventCoordinator** creates event with resources
2. **HOD** reviews and approves
3. **Dean** reviews and approves
4. **InstitutionalHead** validates allocation and approves
5. **EventCoordinator** marks RUNNING then COMPLETED

### Test 2: Rejection and Modification
1. **EventCoordinator** creates event
2. **HOD** rejects with reason
3. **EventCoordinator** modifies and resubmits
4. Approvals cleared, workflow restarts from HOD
5. All levels approve again

### Test 3: Conflict Detection
1. Event allocated to Venue X, Time Y
2. Another event tries same venue/time
3. **InstitutionalHead** rejects with conflict reason
4. **EventCoordinator** modifies venue and resubmits

### Test 4: Resource Management
1. **AdminITC** creates resource (equipment)
2. **EventCoordinator** requests resource
3. **AdminITC** marks resource under maintenance
4. Subsequent requests for that resource flagged
5. **AdminITC** restores availability

---

This comprehensive role-based system ensures transparent, traceable, and fair resource allocation while maintaining institutional constraints and preventing unauthorized modifications or overrides.

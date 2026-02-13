# 📋 REQUIREMENTS GAP ANALYSIS

**Document Date**: February 13, 2026  
**Purpose**: Compare detailed requirements vs. current implementation and identify gaps

---

## Executive Summary

| Category | Status | Details |
|----------|--------|---------|
| **Core Workflows** | 80% | Multi-level approval works; missing disruption handling |
| **Role-Based Access** | 75% | 4/5 roles correctly implemented; Dean visibility incomplete |
| **Occupancy Management** | 60% | Basic tracking works; missing real-time updates |
| **Conflict Explanation** | 20% | Basic validation works; missing detailed conflict analysis |
| **Audit & Logging** | 30% | Minimal tracking; missing comprehensive audit trail |
| **Dashboard System** | 10% | Frontend dashboard stub exists; needs role-specific implementations |
| **Disruption Handling** | 0% | Not implemented |

**Total Feature Coverage**: ~63%

---

## REQUIREMENTS COMPLIANCE MATRIX

### ✅ IMPLEMENTED & COMPLETE

#### 1. Event Request Submission
```
✓ EventCoordinator can submit event request with:
  ✓ Schedule (startTime, endTime)
  ✓ Participant count
  ✓ Venue preference
  ✓ Resource requirements (mandatory/optional)
  ✓ Duration calculation
  ✓ Event description
  ✓ Location specification

Implementation: /api/createEvent
Completeness: 100%
```

#### 2. Multi-Level Approval Workflow
```
✓ Strict approval order enforced: HOD → Dean → InstitutionalHead
✓ No stage skipping
✓ Each role sees only their level events
✓ Approval records track decision

Implementation: /api/approveEvent
Completeness: 100%
```

#### 3. Rejection with Reason
```
✓ Rejection level tracked (HOD, Dean, InstitutionalHead)
✓ Rejection reason recorded
✓ Event marked as REJECTED
✓ EventCoordinator notified implicitly

Implementation: /api/rejectEvent
Completeness: 100%
```

#### 4. Modification Workflow
```
✓ EventCoordinator can modify rejected events
✓ ALL approvals cleared automatically
✓ Fresh approval records created
✓ Workflow restarts from HOD
✓ EventModification audit record created

Implementation: /api/modifyEvent
Completeness: 100%
```

#### 5. Basic Allocation Validation
```
✓ Venue capacity check (HARD constraint)
✓ Time conflict detection
✓ Maintenance status respected
✓ Resource availability validation

Implementation: /services/allocationService
Completeness: 80%
Note: Missing detailed conflict explanation
```

#### 6. Basic Occupancy Tracking
```
✓ Venue occupancy state maintained
✓ Resource occupancy state maintained
✓ Role-based visibility implemented
✓ Occupancy calculations (totalParticipants, availableCapacity)

Implementation: /api/getOccupancy
Completeness: 85%
Note: Real-time updates not fully implemented
```

#### 7. Resource Management (AdminITC)
```
✓ Create/update resources
✓ Toggle maintenance status
✓ Delete resources
✓ AdminITC-only access control

Implementation: /api/manageResource
Completeness: 100%
```

---

### ⚠️ PARTIALLY IMPLEMENTED

#### 1. Role-Based Access Control
```
Current Status: 4/5 roles complete
Implemented:
  ✓ EventCoordinator - Create, request, view own
  ✓ HOD - Approve department events, view dept occupancy
  ✓ InstitutionalHead - Final approval, institution-wide visibility
  ✓ AdminITC - Resource management, full visibility

Missing/Incomplete:
  ✗ Dean - Cannot view school-wide (only sees department)
  ✗ Cross-department conflict resolution not fully enabled

Gap: Dean visibility limited by lack of School field in User model
Priority: HIGH
Impact: Dean cannot properly perform cross-department prioritization
```

#### 2. Occupancy State Management
```
Current Status: Static query-based
Implemented:
  ✓ GET /api/getOccupancy returns current state
  ✓ Role-based filtering applied
  ✓ Venue and resource calculations correct

Missing:
  ✗ Real-time updates NOT triggered on approvals
  ✗ Real-time updates NOT triggered on rejections
  ✗ Real-time updates NOT triggered on reallocations
  ✗ Real-time updates NOT triggered on event start/completion
  ✗ No websocket or polling for live updates
  ✗ No occupancy state consistency enforcement

Gap: Requirement states "Continuously updated in real time" with "2 second response"
Current: Only updates on explicit API call
Priority: CRITICAL
Impact: Multiple approvers may see stale occupancy data; conflicts possible
```

#### 3. Allocation Validation Logic
```
Current Status: Basic validation only
Implemented:
  ✓ Checks venue capacity
  ✓ Checks time conflicts
  ✓ Checks maintenance status
  ✓ Checks resource availability

Missing:
  ✗ Minimal conflicting set identification
  ✗ Detailed conflict explanation system
  ✗ Priority-based escalation
  ✗ Disruption minimization recommendations

Gap: Requirement: "When allocation becomes infeasible, system must identify 
and explain the minimal conflicting set"
Current: Returns simple "conflict detected" without explanation
Priority: HIGH
Impact: Users cannot understand why requests fail; cannot take corrective action
```

---

### ❌ NOT IMPLEMENTED

#### 1. Event Disruption Handling
```
Requirement: "System must dynamically handle disruptions such as:
  - Event delays
  - Partial equipment or food shortages
  - Priority escalations"

Current Implementation: NONE (0%)

Missing Components:
  ✗ Event delay notification system
  ✗ Cascade impact analysis (if event delays, what else is affected?)
  ✗ Resource shortage handling (what gets reallocated?)
  ✗ Priority escalation workflow
  ✗ Dynamic reallocation engine

Priority: CRITICAL
Impact: No way to handle real-world disruptions during event execution
Example Scenario: "Projectors unavailable during event - cannot reallocate automatically"
```

#### 2. Comprehensive Audit Logging System
```
Requirement: "Explainability: Every approval, rejection, or conflict 
must be justified. Reliability: No data loss during updates"

Current Implementation: Partial (30%)

Current Logging:
  ✓ Approvals recorded with approvedBy
  ✓ Rejections recorded with reason
  ✓ Modifications recorded

Missing:
  ✗ No dedicated AuditLog model
  ✗ No timestamp tracking for state changes
  ✗ No change details tracking (what exactly changed?)
  ✗ No who-approved-what-when comprehensive log
  ✗ No conflict explanation archive
  ✗ No system action logging (validations, reallocations)
  ✗ No data loss protection verification

Priority: HIGH
Impact: Cannot trace all system decisions; compliance/audit trail incomplete
```

#### 3. Real-Time Dashboard System
```
Requirement: "Role-Specific Dashboard System - Presents views and actions 
strictly based on role authority"

Current Implementation: Stub only (10%)

Current State:
  ✓ Basic Dashboard component exists
  ✓ Shows event list for current user
  ✓ Shows basic stats (pending, approved, venues)

Missing Role-Specific Dashboards:
  ✗ EventCoordinator Dashboard
    - Event creation wizard
    - My events (filter by status)
    - Resource requests for my events
    - Modification workflow UI
    - My occupancy view

  ✗ HOD Dashboard
    - Department events (PENDING_HOD status)
    - Approve/Reject interface
    - Department occupancy view
    - Conflict indicators for dept

  ✗ Dean Dashboard
    - School-wide events (PENDING_DEAN status)
    - Cross-department conflict resolution UI
    - School occupancy view
    - Priority adjustment interface

  ✗ InstitutionalHead Dashboard
    - Institution-wide events (PENDING_HEAD status)
    - Allocation validation details
    - Conflict explanation display
    - Full institutional occupancy
    - Priority override interface

  ✗ AdminITC Dashboard
    - Resource management interface
    - Maintenance status toggle
    - Real-time occupancy monitoring
    - Resource allocation visualization
    - Shortage/failure alerts

Priority: HIGH
Impact: Cannot effectively perform role-specific workflows without proper UI
```

#### 4. Dynamic Allocation & Conflict Explanation Engine
```
Requirement: "Dynamic Allocation, Validation & Conflict Explanation Engine
- Computes allocations
- Detects infeasibility
- Minimizes disruption
- Explains decisions"

Current Implementation: Minimal (20%)

Current State:
  ✓ Basic validation checks present
  ✓ Conflict detection works

Missing:
  ✗ Minimal conflicting set algorithm
  ✗ Conflict explanation generator
  ✗ Disruption minimization algorithm
  ✗ Alternative suggestions (if you reduce participants, it fits)
  ✗ Reallocation optimization
  ✗ Priority-based resource allocation
  ✗ Peak load balancing

Priority: HIGH
Impact: Cannot provide actionable feedback on why allocations fail
Example: Event rejected for "capacity exceeded" - but no suggestion to reduce 
participants or change venue
```

#### 5. Dynamic Reallocation on Failures
```
Requirement: "Admin/ITC Team must handle failures or maintenance updates
by triggering revalidation, reallocation, or rejection"

Current Implementation: NONE (0%)

Missing:
  ✗ Failure notification system
  ✗ When resource marked unavailable → affected events list
  ✗ Reallocation suggestions
  ✗ Automatic cascade rejection
  ✗ User notifications on reallocation

Priority: CRITICAL
Impact: When resource fails, no automatic system response
Example: "Projector fails - events using it get no notification"
```

#### 6. Event Lifecycle Post-Completion
```
Requirement: "Post-Event Closure & Resource Release Module
- Handles event completion
- Resource release
- Occupancy update
- Audit logging"

Current Implementation: Partial (50%)

Current State:
  ✓ Can mark event as COMPLETED
  ✓ Can mark event as RUNNING

Missing:
  ✗ Explicit resource release workflow
  ✗ Occupancy state rollback on completion
  ✗ Automatic resource deallocation
  ✗ Completion confirmation from all stakeholders
  ✗ Post-event feedback collection
  ✗ Resource condition reporting (was equipment damaged?)

Priority: MEDIUM
Impact: Resources not properly released; occupancy state remains stale
```

---

## DETAILED GAP ANALYSIS

### Gap 1: School-Level Organization

**Requirement Location**: Section 3 - Dean Role
```
"Dean of School
- Reviews HOD-approved requests
- Resolves cross-department conflicts
- Can adjust priorities when multiple events compete
- Can view venue occupancy state across departments within the school
- Cannot exceed physical or institutional constraints"
```

**Current Implementation**:
```typescript
// In User model - NO school field
model User {
  id        String
  name      String
  role      Role
  department String  // ← Only department, no school
  createdAt DateTime
  updatedAt DateTime
}

// In getOccupancy - Dean cannot properly filter by school
case 'Dean':
  // Can see occupancy for events in their school (all departments in school)
  // This would need a school field or department mapping
  // For now, including logic for multiple departments
  break;  // ← No actual filtering!
```

**What Needs to Change**:
1. Add `school` field to User model
2. Add `school` field to Event model (derived from creator's school)
3. Update getOccupancy to filter by school for Dean role
4. Create department-to-school mapping

**Priority**: HIGH
**Effort**: 2-3 hours
**Impact**: Dean cannot see cross-department events in their school

---

### Gap 2: Real-Time Occupancy Updates

**Requirement Location**: Section 5 - Functional Requirements
```
"Venue occupancy and resource availability states must be continuously 
updated in real time in response to approvals, rejections, reallocations, 
failures, additional requests, and event completion."

"Responsiveness: Availability updates within 2 seconds"
```

**Current Implementation**:
```
GET /api/getOccupancy returns current snapshot
Updates: Only when explicitly queried (not real-time)
Response Time: ~500ms (good for single query, bad for live monitoring)
Polling: Would require frontend polling every 2 seconds (inefficient)
```

**What Needs to Change**:
1. Add WebSocket support for real-time updates OR
2. Implement server-sent events (SSE) for occupancy changes OR
3. Create `/api/subscribeOccupancy` endpoint for polling-based real-time

Implementation Options:
- **Option A (Simplest)**: Frontend polling with 2-second intervals
- **Option B (Better)**: Server-Sent Events (SSE) for one-way real-time
- **Option C (Best)**: WebSocket for bidirectional real-time

Recommended: Option B (SSE) - easier to scale than WebSocket, simpler than polling

**Priority**: CRITICAL
**Effort**: 6-8 hours
**Impact**: Multiple approvers see stale data; conflicts possible

---

### Gap 3: Conflict Explanation System

**Requirement Location**: Section 4 - Dynamic Allocation & Conflict Explanation
```
"Dynamic Allocation, Validation & Conflict Explanation Engine
- Detects infeasibility
- Explains decisions"

"When allocation becomes infeasible, the system must identify and explain 
the minimal conflicting set."
```

**Current Implementation**:
```typescript
// From allocationService.ts
if (conflicts.length > 0) {
  return {
    hasConflict: true,
    reason: "Conflict detected",  // ← Generic message
    conflicts: conflicts
  };
}
```

**What Needs to Change**:
1. Create ConflictAnalyzer service
2. Identify which constraint failed (capacity, time, maintenance, resource)
3. Generate human-readable explanation
4. Suggest corrections

Example Output Needed:
```json
{
  "hasConflict": true,
  "type": "capacity_exceeded",
  "explanation": "Requested 250 participants but Main Auditorium has capacity 200",
  "conflictingSet": [
    {
      "eventId": "evt1",
      "title": "Tech Conference",
      "occupiedSlots": 200,
      "availableSlots": 0
    }
  ],
  "suggestions": [
    "Reduce participant count to 200 or less",
    "Select larger venue (Outdoor Arena - capacity 500)",
    "Schedule on different date (2024-03-16 available)"
  ],
  "minimumRelocationNeeded": "Move 50 participants or find larger venue"
}
```

**Priority**: HIGH
**Effort**: 4-5 hours
**Impact**: Users cannot understand why requests fail

---

### Gap 4: Event Disruption Handling

**Requirement Location**: Section 5 - Functional Requirements
```
"The system must dynamically handle disruptions such as:
- Event delays
- Partial equipment or food shortages
- Priority escalations"
```

**Current Implementation**: NONE

**What Needs to Change**:
1. Create DisruptionNotification model
2. Create `/api/notifyDisruption` endpoint
3. Create `/api/triggerReallocation` endpoint
4. Create cascade impact analysis

Example Workflow Needed:
```
Admin reports: "Projector failed at 2:00 PM"
↓
System finds all events using projector in that time
↓
Affected events analysis:
  - Event A: Needs projector (mandatory)
  - Event B: Needs projector (optional)
↓
For Event A (mandatory): 
  - Option 1: Find alternate projector (if available)
  - Option 2: Reject event with notification
↓
For Event B (optional):
  - Mark as "resource unavailable" but continue event
↓
Send notifications to all EventCoordinators
↓
Update occupancy state
↓
Log in audit trail
```

**Priority**: CRITICAL
**Effort**: 8-10 hours
**Impact**: Cannot handle real-world failures

---

### Gap 5: Audit Logging System

**Requirement Location**: Section 6 - Non-Functional Requirements
```
"Explainability: Every approval, rejection, or conflict must be justified
Reliability: No data loss during updates or event closure"
```

**Current Implementation**: Minimal (30%)

**What Needs to Change**:
1. Create AuditLog model
2. Log all state changes
3. Create `/api/getAuditLog` endpoint
4. Verify no data loss on updates

Required AuditLog Fields:
```typescript
model AuditLog {
  id: string
  timestamp: DateTime
  userId: string
  action: string  // "APPROVED", "REJECTED", "MODIFIED", etc.
  entity: string  // "EVENT", "RESOURCE", "ALLOCATION"
  entityId: string
  changes: {
    before: any
    after: any
  }
  reason?: string
  ipAddress: string
  metadata?: any
}
```

**Priority**: HIGH
**Effort**: 5-6 hours
**Impact**: Cannot trace decisions; compliance audit trail incomplete

---

### Gap 6: Priority Escalation System

**Requirement Location**: Section 3 - Dean Role
```
"Dean of School
- Can adjust priorities when multiple events compete
- Resolves cross-department conflicts"
```

**Current Implementation**: NONE

**What Needs to Change**:
1. Add priority field to Event model (e.g., 1-10 scale, or "low", "medium", "high")
2. Update allocation validation to consider priority
3. Create `/api/escalatePriority` endpoint for Dean/InstitutionalHead
4. Implement priority-based reallocation

Priority Logic Needed:
```
When multiple events compete for same venue at same time:
  - Compare priority levels
  - Allocate to highest priority first
  - Offer alternatives to lower priority events
  - Escalation: Dean can increase event priority
  - Final Override: InstitutionalHead can force allocation (if within hard limits)
```

**Priority**: MEDIUM
**Effort**: 4-5 hours
**Impact**: Cannot resolve resource competition; fairness issues

---

### Gap 7: Role-Specific Dashboards

**Requirement Location**: Section 4 - Role-Specific Dashboard System
```
"Dashboards must expose only role-relevant actions and data"
```

**Current Implementation**: Generic dashboard stub

**What Needs to Change**: Create 5 role-specific dashboard pages

**EventCoordinator Dashboard**:
- Event creation wizard
- My events list (with filter by status)
- Resource requests for my events
- Modification requests interface
- My venue occupancy
- Feedback/notifications from higher roles

**HOD Dashboard**:
- Events pending HOD approval
- Department occupancy view
- Conflict indicators
- Approve/Reject interface
- Department resource status

**Dean Dashboard**:
- Events pending Dean approval
- School occupancy view
- Cross-department conflicts
- Priority adjustment interface
- Resource sharing analytics

**InstitutionalHead Dashboard**:
- Events pending final approval
- Institution occupancy view
- Conflict explanation display
- Allocation validation details
- System health metrics

**AdminITC Dashboard**:
- Resource management interface
- Occupancy monitoring (real-time)
- Maintenance tracking
- Resource allocation visualization
- System logs

**Priority**: HIGH
**Effort**: 12-15 hours
**Impact**: Cannot efficiently perform role-specific workflows

---

## IMPLEMENTATION PRIORITY

### CRITICAL (Must fix first)
1. **Real-time occupancy updates** (Gap 2) - 6-8 hours
2. **Event disruption handling** (Gap 4) - 8-10 hours
3. **Conflict explanation system** (Gap 3) - 4-5 hours

### HIGH (Must fix for production)
1. **School-level organization** (Gap 1) - 2-3 hours
2. **Audit logging system** (Gap 5) - 5-6 hours
3. **Role-specific dashboards** (Gap 7) - 12-15 hours

### MEDIUM (Nice to have)
1. **Priority escalation system** (Gap 6) - 4-5 hours

---

## EFFORT ESTIMATE

| Category | Hours | Priority |
|----------|-------|----------|
| Real-time occupancy | 6-8 | CRITICAL |
| Disruption handling | 8-10 | CRITICAL |
| Conflict explanation | 4-5 | CRITICAL |
| School field addition | 2-3 | HIGH |
| Audit logging | 5-6 | HIGH |
| Role dashboards | 12-15 | HIGH |
| Priority escalation | 4-5 | MEDIUM |
| **TOTAL** | **41-52 hours** | — |

---

## RECOMMENDED NEXT STEPS

### Phase 1: Critical Features (10-13 hours)
1. Implement conflict explanation system
2. Add basic disruption notification
3. Start real-time occupancy updates

### Phase 2: High-Priority Features (14-18 hours)
1. Complete real-time occupancy with WebSocket/SSE
2. Add school field to User/Event models
3. Implement audit logging

### Phase 3: User Experience (12-15 hours)
1. Build role-specific dashboards
2. Create disruption handling UI
3. Implement priority escalation

---

## CONCLUSION

Current implementation covers ~63% of requirements. Major gaps:
- Real-time system state management
- Disruption handling and dynamic reallocation
- Detailed conflict explanations
- Comprehensive audit trails
- Role-specific UI dashboards

Recommended approach:
1. Start with critical backend features
2. Add real-time capabilities
3. Build role-specific dashboards
4. Test with full workflow scenarios

Estimated time to full compliance: 40-50 hours of development

---

**Document Status**: Ready for review and prioritization
**Next Action**: Review with team and confirm implementation priorities

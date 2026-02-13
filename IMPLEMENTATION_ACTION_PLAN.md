# 🎯 IMPLEMENTATION ACTION PLAN

**Status**: Ready for execution  
**Last Updated**: February 13, 2026  
**Total Estimated Effort**: 40-50 hours

---

## QUICK REFERENCE

### What's Working (63%)
✅ Multi-level approval workflow  
✅ Event creation with resources  
✅ Basic role-based access  
✅ Rejection and modification  
✅ Basic validation (capacity, time, maintenance)  
✅ Resource management  

### What's Missing (37%)
❌ Real-time occupancy updates  
❌ Event disruption handling  
❌ Conflict explanation details  
❌ School-level organization  
❌ Comprehensive audit logging  
❌ Role-specific dashboards  
❌ Priority escalation  

---

## PHASE 1: CRITICAL FEATURES (10-13 hours)

### Task 1.1: Conflict Explanation System (4-5 hours)

**Objective**: When allocation fails, explain WHY and suggest fixes

**Implementation Steps**:

1. **Create ConflictAnalyzer Service**
```typescript
// File: services/conflictAnalyzer.ts
export interface ConflictExplanation {
  hasConflict: boolean;
  type: 'capacity_exceeded' | 'time_conflict' | 'resource_unavailable' | 'maintenance';
  explanation: string;
  conflictingSet: {
    eventId: string;
    title: string;
    conflictReason: string;
  }[];
  suggestions: string[];
  alternativeSlots?: {
    date: DateTime;
    status: string;
  }[];
  minimalRelocationNeeded?: string;
}

export function explainConflict(
  venue: Venue,
  participantCount: number,
  startTime: DateTime,
  endTime: DateTime,
  conflictingEvents: Event[]
): ConflictExplanation {
  // Analyze conflict and generate explanation
}
```

2. **Update validateAllocation to use ConflictAnalyzer**
```typescript
// In allocationService.ts
const conflict = explainConflict(venue, participants, start, end, existing);
if (conflict.hasConflict) {
  return {
    hasConflict: true,
    explanation: conflict.explanation,  // ← Human-readable
    suggestions: conflict.suggestions,  // ← Actionable suggestions
    ...conflict
  };
}
```

3. **Update approveEvent to return conflict explanation**
```typescript
// In api/approveEvent.ts
if (validation.hasConflict) {
  return res.status(409).json({
    success: false,
    conflict: validation,  // ← Full explanation
    eventId,
    status: 'REJECTED'
  });
}
```

**Testing**:
- Test capacity exceeded scenario
- Test time conflict scenario
- Test resource unavailable scenario
- Verify suggestion accuracy

**Acceptance Criteria**:
- ✅ Every conflict has a specific type
- ✅ Every conflict has a clear explanation
- ✅ At least 1 suggestion provided per conflict
- ✅ EventCoordinators can understand and act on explanation

---

### Task 1.2: Basic Disruption Notification (2-3 hours)

**Objective**: AdminITC can report disruptions; system identifies affected events

**Implementation Steps**:

1. **Create DisruptionNotification Model**
```prisma
// In schema.prisma
model DisruptionNotification {
  id              String   @id @default(cuid())
  resourceId      String   // Which resource failed
  resource        Resource @relation(fields: [resourceId], references: [id])
  type            String   // "FAILURE", "SHORTAGE", "DELAY", "MAINTENANCE"
  description     String
  startTime       DateTime
  estimatedEndTime DateTime?
  affectedEventIds String[] // JSON array of event IDs
  status          String   @default("ACTIVE") // ACTIVE, RESOLVED
  createdBy       String   // AdminITC user
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

2. **Create /api/notifyDisruption Endpoint**
```typescript
// File: api/notifyDisruption.ts
export default async function handler(req: any, res: any) {
  // POST /api/notifyDisruption
  // Body: { resourceId, type, description, startTime, estimatedEndTime, userId }
  
  // Verify AdminITC role
  // Find all affected events
  // Create DisruptionNotification
  // Return affected events list
}
```

3. **Identify Affected Events**
```typescript
// Helper function in disruption service
async function findAffectedEvents(
  resourceId: string,
  startTime: DateTime,
  endTime: DateTime
): Promise<Event[]> {
  // Find events using this resource in this time window
  // Return list of affected events
}
```

**Testing**:
- AdminITC reports equipment failure
- System identifies 3 affected events
- Notifications created for affected coordinators

**Acceptance Criteria**:
- ✅ AdminITC can report disruption
- ✅ System finds all affected events (no false negatives)
- ✅ Notification record created with full details
- ✅ Affected event list returned

---

### Task 1.3: Start Real-Time Occupancy Updates (2-4 hours)

**Objective**: Begin implementing occupancy state updates (Phase 1: setup)

**Implementation Steps**:

1. **Create OccupancyUpdater Service**
```typescript
// File: services/occupancyUpdater.ts
export class OccupancyUpdater {
  // Cache for real-time occupancy data
  private occupancyCache: Map<string, OccupancyState> = new Map();
  
  async updateOnApproval(eventId: string): Promise<void> {
    // Update cached occupancy for this event's venue/resources
  }
  
  async updateOnCompletion(eventId: string): Promise<void> {
    // Release venue/resources and update cache
  }
  
  getCachedOccupancy(userId: string, role: Role): OccupancyState {
    // Return cached occupancy for user's role
  }
}
```

2. **Create WebSocket Support (Optional - for Phase 2)**
```typescript
// In vite.config.ts add WebSocket proxy
server: {
  middlewareMode: true,
  ws: true
}
```

3. **Prepare Frontend Hook**
```typescript
// File: src/hooks/useOccupancy.ts
export function useOccupancy() {
  const [occupancy, setOccupancy] = useState<OccupancyState | null>(null);
  
  useEffect(() => {
    // Poll every 2 seconds (temporary)
    const interval = setInterval(() => {
      fetchOccupancy();
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);
  
  return occupancy;
}
```

**Testing**:
- Cache initializes on app start
- Cache updates reflect in manual fetches

**Acceptance Criteria**:
- ✅ OccupancyUpdater service created
- ✅ Cache structure defined
- ✅ Foundation for WebSocket integration ready

---

## PHASE 2: HIGH-PRIORITY FEATURES (14-18 hours)

### Task 2.1: School-Level Organization (2-3 hours)

**Objective**: Enable Dean to view school-wide events

**Implementation Steps**:

1. **Update Prisma Schema**
```prisma
// In schema.prisma
model User {
  id        String
  name      String
  role      Role
  department String
  school    String  // ← ADD THIS: "Engineering", "Science", "Arts"
  createdAt DateTime
  updatedAt DateTime
}

model Event {
  // ... existing fields ...
  school    String?  // ← ADD THIS: derived from coordinator's school
}

// Add to seed data
const hod = await prisma.user.create({
  data: {
    name: "Dr. Ravi",
    role: "HOD",
    department: "CSE",
    school: "Engineering"  // ← NEW
  }
});

const dean = await prisma.user.create({
  data: {
    name: "Dr. Sharma",
    role: "Dean",
    department: "Engineering",  // Dean of this school/department
    school: "Engineering"  // ← NEW
  }
});
```

2. **Update createEvent to Set School**
```typescript
// In api/createEvent.ts
const coordinator = await prisma.user.findUnique({
  where: { id: userId }
});

const event = await prisma.event.create({
  data: {
    // ... existing fields ...
    school: coordinator.school  // ← Auto-set from creator
  }
});
```

3. **Update getOccupancy for Dean**
```typescript
// In api/getOccupancy.ts
case 'Dean':
  where.school = user.school;  // ← Now properly filters by school
  break;
```

4. **Run Database Migration**
```bash
npx prisma migrate dev --name add_school_field
```

**Testing**:
- Create user with school="Engineering"
- Create event as EventCoordinator from CSE dept
- Login as Dean of Engineering
- Verify event appears in Dean's occupancy query

**Acceptance Criteria**:
- ✅ User model has school field
- ✅ Event model has school field
- ✅ School field auto-populated on event creation
- ✅ Dean can see school-wide events

---

### Task 2.2: Comprehensive Audit Logging (5-6 hours)

**Objective**: Track all system changes for compliance and debugging

**Implementation Steps**:

1. **Create AuditLog Model**
```prisma
// In schema.prisma
model AuditLog {
  id          String   @id @default(cuid())
  timestamp   DateTime @default(now())
  userId      String   // Who did it
  user        User     @relation(fields: [userId], references: [id])
  action      String   // "CREATED", "APPROVED", "REJECTED", etc.
  entityType  String   // "EVENT", "APPROVAL", "RESOURCE", etc.
  entityId    String   // Which entity
  before      Json?    // Previous state
  after       Json?    // New state
  reason      String?  // Why did it happen
  metadata    Json?    // Additional context
  
  createdAt   DateTime @default(now())
}
```

2. **Create AuditLogger Service**
```typescript
// File: services/auditLogger.ts
export class AuditLogger {
  static async log(
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    before?: any,
    after?: any,
    reason?: string,
    metadata?: any
  ): Promise<void> {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        before,
        after,
        reason,
        metadata
      }
    });
  }
}
```

3. **Add Logging to All State-Changing Endpoints**
```typescript
// In api/approveEvent.ts - after approval
await AuditLogger.log(
  userId,
  'APPROVED',
  'EVENT',
  eventId,
  { status: 'PENDING_HOD' },
  { status: 'PENDING_DEAN' },
  'HOD approved',
  { role: user.role, department: user.department }
);

// In api/rejectEvent.ts
await AuditLogger.log(
  userId,
  'REJECTED',
  'EVENT',
  eventId,
  { status: previousStatus },
  { status: 'REJECTED' },
  reason,
  { rejectionLevel: user.role }
);

// In api/createEvent.ts
await AuditLogger.log(
  userId,
  'CREATED',
  'EVENT',
  event.id,
  null,
  event,
  'Event created',
  { participantCount: event.participantCount }
);
```

4. **Create /api/getAuditLog Endpoint**
```typescript
// File: api/getAuditLog.ts
export default async function handler(req: any, res: any) {
  // GET /api/getAuditLog?entityId=event123&entityType=EVENT
  // Returns chronological audit trail
  // Only InstitutionalHead and AdminITC can view
}
```

**Testing**:
- Create event → verify log entry
- Approve event → verify log entry with state change
- Reject event → verify log entry with reason
- Query audit log → verify chronological order

**Acceptance Criteria**:
- ✅ All state changes logged with before/after
- ✅ User, action, timestamp recorded
- ✅ Reason captured for approvals/rejections
- ✅ Audit trail queryable and immutable

---

### Task 2.3: Complete Real-Time Occupancy Updates (6-8 hours)

**Objective**: Implement 2-second response time occupancy updates

**Implementation Steps**:

**Option A: Server-Sent Events (Recommended)**

1. **Create SSE Endpoint**
```typescript
// File: api/subscribeOccupancy.ts
export default async function handler(req: any, res: any) {
  const { userId } = req.query;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  // Send initial occupancy
  const occupancy = await getOccupancy(userId);
  res.write(`data: ${JSON.stringify(occupancy)}\n\n`);
  
  // Set up polling for updates
  const interval = setInterval(async () => {
    const updated = await getOccupancy(userId);
    res.write(`data: ${JSON.stringify(updated)}\n\n`);
  }, 2000);
  
  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });
}
```

2. **Update Frontend Hook**
```typescript
// File: src/hooks/useOccupancy.ts
export function useOccupancy() {
  const [occupancy, setOccupancy] = useState<OccupancyState | null>(null);
  const { user } = useAuth();
  
  useEffect(() => {
    if (!user?.id) return;
    
    const eventSource = new EventSource(
      `/api/subscribeOccupancy?userId=${user.id}`
    );
    
    eventSource.onmessage = (event) => {
      setOccupancy(JSON.parse(event.data));
    };
    
    eventSource.onerror = () => {
      eventSource.close();
    };
    
    return () => eventSource.close();
  }, [user?.id]);
  
  return occupancy;
}
```

3. **Trigger Updates on State Changes**
```typescript
// In api/approveEvent.ts - after approval
await triggerOccupancyUpdate(event.venueId);

// Function to notify all subscribed clients
async function triggerOccupancyUpdate(venueId: string) {
  // In real app with persistent connections, emit update
  // For now, SSE clients will fetch on next 2-second cycle
}
```

4. **Update Dashboard to Use Real-Time Hook**
```typescript
// In DashboardPage.tsx
export function DashboardPage() {
  const occupancy = useOccupancy();  // ← Real-time updates
  const events = useEvents();         // ← Event list
  
  return (
    <AppLayout>
      {/* Display real-time occupancy */}
      <OccupancySection occupancy={occupancy} />
      {/* ... */}
    </AppLayout>
  );
}
```

**Testing**:
- Open browser and connect to occupancy stream
- Create/approve event in another browser tab
- Verify first tab updates within 2 seconds

**Acceptance Criteria**:
- ✅ Occupancy updates within 2 seconds of state change
- ✅ No manual page refresh needed
- ✅ All roles receive role-appropriate occupancy
- ✅ Multiple concurrent subscribers supported

---

## PHASE 3: USER EXPERIENCE (12-15 hours)

### Task 3.1: Build Role-Specific Dashboards (12-15 hours)

**Objective**: Create tailored dashboards for each role

**EventCoordinator Dashboard** (3 hours):
```typescript
// File: src/pages/CoordinatorDashboard.tsx
- Event Creation Wizard (start new event)
- My Events list (with filter: pending, approved, running, completed)
- Resource Requests (show for each event)
- Modification Requests (if event was rejected)
- My Occupancy (real-time view)
- Notifications (new rejections, approvals)
```

**HOD Dashboard** (3 hours):
```typescript
// File: src/pages/HODDashboard.tsx
- Department Events Queue (status=PENDING_HOD)
- Approve/Reject Interface (inline)
- Department Occupancy (real-time)
- Conflict Indicators (capacity, time issues)
- Resource Availability (dept view)
```

**Dean Dashboard** (3 hours):
```typescript
// File: src/pages/DeanDashboard.tsx
- School-Wide Events Queue (status=PENDING_DEAN)
- Cross-Department Conflicts (highlight)
- School Occupancy (real-time)
- Priority Adjustment Interface
- Resource Sharing Analytics
```

**InstitutionalHead Dashboard** (3 hours):
```typescript
// File: src/pages/InstitutionalHeadDashboard.tsx
- Institution Events Queue (status=PENDING_HEAD)
- Allocation Validation Details (why conflicts)
- Conflict Explanation Display
- Full Institutional Occupancy
- System Health Metrics
- Priority Override Interface
```

**AdminITC Dashboard** (3 hours):
```typescript
// File: src/pages/AdminITCDashboard.tsx
- Resource Management Interface (create, edit, delete)
- Maintenance Status Toggle
- Occupancy Monitoring (real-time)
- Resource Allocation Visualization
- Shortage/Failure Alerts
- System Logs
```

**Testing Plan**:
- Test each role dashboard loads correctly
- Test role-specific actions available
- Test no unauthorized actions exposed
- Test real-time updates appear in dashboard

**Acceptance Criteria**:
- ✅ EventCoordinator can create events from dashboard
- ✅ HOD can approve/reject efficiently
- ✅ Dean sees cross-department view
- ✅ InstitutionalHead sees all institution data
- ✅ AdminITC can manage resources

---

### Task 3.2: Priority Escalation System (4-5 hours)

**Objective**: Enable Dean/InstitutionalHead to adjust event priorities

**Implementation Steps**:

1. **Add Priority Field to Event Model**
```prisma
model Event {
  // ... existing fields ...
  priority    Int      @default(5)  // 1-10 scale, 1=lowest, 10=highest
  priorityReason String?            // Why this priority
  prioritySetBy String?             // Who set it
}
```

2. **Create /api/escalatePriority Endpoint**
```typescript
// File: api/escalatePriority.ts
export default async function handler(req: any, res: any) {
  // POST /api/escalatePriority
  // Body: { eventId, newPriority, reason, userId }
  // Only Dean and InstitutionalHead can escalate
  
  if (user.role !== 'Dean' && user.role !== 'InstitutionalHead') {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      priority: newPriority,
      priorityReason: reason,
      prioritySetBy: userId
    }
  });
  
  // Log in audit trail
  await AuditLogger.log(userId, 'ESCALATED', 'EVENT', eventId, 
    { priority: oldPriority }, { priority: newPriority }, reason);
}
```

3. **Update Allocation Validation to Consider Priority**
```typescript
// In services/allocationService.ts
function validateAllocationWithPriority(
  venue: Venue,
  event: Event,
  existingEvents: Event[]
): AllocationResult {
  // If conflict: compare priorities
  // Allocate to higher priority first
  // Offer alternatives to lower priority
}
```

4. **Add Escalation UI to Dean Dashboard**
```typescript
// In DeanDashboard.tsx
<EscalationPanel>
  <PrioritySlider 
    value={event.priority} 
    onChange={handlePriorityChange}
  />
  <ReasonInput placeholder="Why escalate?" />
  <button onClick={escalate}>Escalate Priority</button>
</EscalationPanel>
```

**Testing**:
- Dean escalates event priority
- InstitutionalHead overrides priority
- Verification: higher priority events get resources first

**Acceptance Criteria**:
- ✅ Dean can escalate event priority
- ✅ Priority affects allocation decisions
- ✅ Reason logged in audit trail
- ✅ Escalation reversible

---

### Task 3.3: Disruption Handling UI (2-3 hours)

**Objective**: Create interface for reporting and responding to disruptions

**Implementation Steps**:

1. **AdminITC Disruption Reporting Form**
```typescript
// File: src/components/DisruptionForm.tsx
- Resource selector (dropdown)
- Disruption type (failure, shortage, delay, maintenance)
- Description
- Estimated end time
- Submit button
```

2. **Affected Events Display**
```typescript
// Show results after disruption reported
- List all affected events
- Show event coordinator contact
- Suggest actions:
  * Find alternate resource
  * Request time shift
  * Reduce scope
  * Cancel event
```

3. **EventCoordinator Disruption Alerts**
```typescript
// Notify EC of disruption
- Pop-up notification
- Show suggested alternatives
- Allow accept/reject of alternatives
- Request to reschedule
```

**Testing**:
- AdminITC reports equipment failure
- System finds affected events
- EventCoordinators receive notifications
- Coordinators can request alternatives

**Acceptance Criteria**:
- ✅ Disruption reported to system
- ✅ All affected events identified
- ✅ Notifications sent to coordinators
- ✅ Alternative options available

---

## INTEGRATION TESTING WORKFLOW

After each phase, test complete workflows:

### Test Workflow 1: Normal Approval Flow
```
1. EC creates event with resources
2. HOD approves (occupancy updates real-time)
3. Dean approves
4. InstitutionalHead approves with validation
5. Event marked APPROVED
6. Verify audit log has all entries
```

### Test Workflow 2: Rejection & Modification
```
1. HOD rejects with explanation
2. EC receives conflict explanation
3. EC modifies event
4. Fresh approvals created
5. Verify all old approvals deleted
6. Verify audit trail shows modification
```

### Test Workflow 3: Disruption Handling
```
1. Event approved and running
2. AdminITC reports equipment failure
3. System identifies affected event
4. EC receives disruption notification
5. EC accepts alternative
6. Event continues with alternative
7. Verify occupancy updated
```

### Test Workflow 4: Role-Based Visibility
```
1. EC sees only own events
2. HOD sees only dept events
3. Dean sees school events
4. InstitutionalHead sees all events
5. AdminITC sees all events (mgmt view)
```

---

## DEPLOYMENT CHECKLIST

After all phases complete:

- [ ] All endpoints tested and working
- [ ] All audit logs created and queryable
- [ ] Occupancy updates in real-time (< 2 sec)
- [ ] Conflict explanations detailed and actionable
- [ ] Disruption handling functional
- [ ] All role dashboards working
- [ ] Priority escalation tested
- [ ] Database migration scripts ready
- [ ] Environment variables configured
- [ ] Error handling comprehensive
- [ ] User documentation complete
- [ ] Training materials prepared

---

## NEXT IMMEDIATE ACTION

**Start with Phase 1, Task 1.1: Conflict Explanation System**

Reason:
- Foundation for other features
- Improves user experience immediately
- Supports disruption handling
- Enables better decision-making

Estimated time: 4-5 hours  
Impact: High

---

**Document Status**: Ready for implementation  
**Version**: 1.0  
**Last Updated**: February 13, 2026

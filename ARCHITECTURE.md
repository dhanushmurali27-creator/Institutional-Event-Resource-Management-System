# System Architecture & Workflows

## 🏗️ System Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                              │
│                    (React + TypeScript)                            │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │             Login Page (Glassmorphism UI)               │    │
│  │  Role Selection: EC / HOD / Dean / Head / AdminITC      │    │
│  └──────────────────────────────────────────────────────────┘    │
│                           ↓                                        │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │           AppLayout (Sidebar + Main Content)            │    │
│  │  ┌─────────────────┐  ┌──────────────────────────────┐ │    │
│  │  │   SIDEBAR       │  │   DASHBOARD / PAGE CONTENT   │ │    │
│  │  │ - User Info     │  │ - Stats Cards                │ │    │
│  │  │ - Role Badge    │  │ - Event Table                │ │    │
│  │  │ - Logout        │  │ - Approve/Reject Buttons     │ │    │
│  │  └─────────────────┘  └──────────────────────────────┘ │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
                              │ HTTP/REST
                              ↓
┌────────────────────────────────────────────────────────────────────┐
│                    VERCEL EDGE NETWORK                             │
│           (Serverless Functions - Auto Scaling)                   │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─────────────────────┐  ┌──────────────────────────────────┐   │
│  │  API Router Layer   │  │    Route Handlers               │   │
│  ├─────────────────────┤  ├──────────────────────────────────┤   │
│  │ Vercel.json         │  │ createEvent.ts                   │   │
│  │ Routes Config       │  │ approveEvent.ts                  │   │
│  │ Proxy Rules         │  │ rejectEvent.ts                   │   │
│  └─────────────────────┘  │ getEvents.ts                     │   │
│                           │ updateEventStatus.ts            │   │
│  ┌─────────────────────┐  │ manageVenue.ts                   │   │
│  │  Middleware         │  │ seed.ts                          │   │
│  ├─────────────────────┤  └──────────────────────────────────┘   │
│  │ Auth Validation     │                                          │
│  │ Role Check          │  ┌──────────────────────────────────┐   │
│  │ Input Validation    │  │    Service Layer                 │   │
│  │ Error Handling      │  ├──────────────────────────────────┤   │
│  └─────────────────────┘  │ allocationService.ts:           │   │
│                           │ - checkMaintenance()             │   │
│                           │ - checkCapacity()                │   │
│                           │ - checkTimeConflict()            │   │
│                           │ - validateAllocation()           │   │
│                           │                                  │   │
│                           │ approvalService.ts:              │   │
│                           │ - validateApprovalStage()        │   │
│                           │ - moveToNextStage()              │   │
│                           │ - recordApprovalDecision()       │   │
│                           └──────────────────────────────────┘   │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │            Prisma ORM Layer                             │    │
│  │  (Type-safe database access)                            │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
                              │ SQL
                              ↓
┌────────────────────────────────────────────────────────────────────┐
│              SUPABASE POSTGRESQL DATABASE                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐ ┌───────────┐   │
│  │   Users    │  │   Venues   │  │   Events   │ │Approvals  │   │
│  ├────────────┤  ├────────────┤  ├────────────┤ ├───────────┤   │
│  │ id         │  │ id         │  │ id         │ │ id        │   │
│  │ name       │  │ name       │  │ title      │ │ eventId   │   │
│  │ role       │  │ capacity   │  │ department │ │ role      │   │
│  │ department │  │ maintenance│  │ participants
│ │ approved  │   │
│  │ timestamps │  │ timestamps │  │ venueId    │ │ reason    │   │
│  └────────────┘  └────────────┘  │ startTime  │ └───────────┘   │
│                                   │ endTime    │                  │
│                                   │ status     │                  │
│                                   │ rejection  │                  │
│                                   │ createdById│                  │
│                                   │ timestamps │                  │
│                                   └────────────┘                  │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Event Approval Workflow

### State Machine Diagram

```
                    ┌─────────────────────┐
                    │  EVENT CREATED      │
                    │  (PENDING_HOD)      │
                    └──────────┬──────────┘
                               │
                        ┌──────▼────────┐
                        │ HOD Reviews   │
                        └──────┬────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
              ┌─────▼─────┐        ┌─────▼─────┐
              │ REJECTS   │        │ APPROVES  │
              │ Event     │        │           │
              │ REJECTED  │        └─────┬─────┘
              └───────────┘              │
                    ▲                    │
                    │                    ▼
                    │         ┌──────────────────┐
                    │         │ PENDING_DEAN     │
                    │         │ Dean Reviews     │
                    │         └──────────┬───────┘
                    │                    │
                    │         ┌──────────┴──────────┐
                    │         │                     │
                    │    ┌────▼────┐        ┌─────▼─────┐
                    │    │ REJECTS │        │ APPROVES  │
                    │    │ REJECTED│        │           │
                    └────┤         │        └─────┬─────┘
                         └─────────┘              │
                                                  ▼
                              ┌─────────────────────────────┐
                              │ PENDING_HEAD                │
                              │ InstitutionalHead Reviews   │
                              └──────────┬──────────────────┘
                                         │
                              ┌──────────┴───────────┐
                              │                      │
                         ┌────▼────┐      ┌────────▼────────┐
                         │ REJECTS │      │ VALIDATES ALLOC │
                         │ REJECTED│      └────────┬────────┘
                         └─────────┘               │
                              ▲         ┌─────────┴─────────┐
                              │         │                   │
                              │     ┌───▼────┐         ┌────▼─────┐
                              │     │ CONFLICT        │ NO CONFLICT
                              │     │ REJECTED        │ APPROVED
                              │     └────────┘        └────┬──────┘
                              │                           │
                              │                      ┌────▼────────┐
                              │                      │ EventCoord  │
                              │                      │ Marks RUNNING
                              │                      └────┬───────┘
                              │                           │
                              │                      ┌────▼────────┐
                              │                      │ RUNNING      │
                              │                      │ Event Active │
                              │                      └────┬───────┘
                              │                           │
                              │                      ┌────▼─────────┐
                              │                      │ EventCoord   │
                              │                      │ Marks COMPLETE
                              │                      └────┬────────┘
                              │                           │
                              │                      ┌────▼────────┐
                              │                      │ COMPLETED    │
                              │                      │ Venue Released
                              │                      └──────────────┘
                              │
                         Event Modification:
                         └─ Restart Workflow
                            (Goes back to PENDING_HOD)
```

---

## 👥 Role-Based Workflow

### EventCoordinator

```
┌─────────────────────────────────────────┐
│ EventCoordinator Workflow               │
├─────────────────────────────────────────┤
│                                         │
│  [Create Event Form]                   │
│  ├─ Title                              │
│  ├─ Department                         │
│  ├─ Participants                       │
│  ├─ Select Venue                       │
│  └─ Date/Time                          │
│         ↓                               │
│  Submit Event                          │
│         ↓                               │
│  Status: PENDING_HOD                   │
│  (Waiting for HOD approval)            │
│         ↓                               │
│  ┌──────────┐        ┌─────────────┐  │
│  │ APPROVED │        │ REJECTED    │  │
│  └────┬─────┘        └──────┬──────┘  │
│       │                     │         │
│       │ Modify & Resubmit   │         │
│       │ ← ← ← ← ← ← ← ← ← ←│         │
│       │                                 │
│       └─→ [Dashboard]                  │
│           ├─ View Events               │
│           ├─ Mark RUNNING              │
│           ├─ Mark COMPLETED            │
│           └─ Release Venue             │
│                                         │
└─────────────────────────────────────────┘
```

### HOD

```
┌─────────────────────────────────────────┐
│ HOD Workflow                            │
├─────────────────────────────────────────┤
│                                         │
│  [Dashboard] - Department Events       │
│  ├─ Filter: PENDING_HOD                │
│  ├─ Show: Only my department           │
│  └─ Display: Event Details             │
│         ↓                               │
│  Review Event                          │
│  ├─ Check: Title, Department           │
│  ├─ Check: Participants, Venue         │
│  ├─ Check: Date/Time conflicts         │
│  └─ Decision                           │
│         ↓                               │
│     ┌───┴────┐                         │
│     │        │                         │
│ [APPROVE] [REJECT]                    │
│     │        │                         │
│     ↓        ↓                         │
│ Move to   Store                        │
│ PENDING_  Reason                      │
│ DEAN      & REJECT                    │
│           Event                        │
│                                         │
└─────────────────────────────────────────┘
```

### Dean

```
┌─────────────────────────────────────────┐
│ Dean Workflow                           │
├─────────────────────────────────────────┤
│                                         │
│  [Dashboard] - Cross-Department Events │
│  ├─ Filter: PENDING_DEAN               │
│  ├─ Show: All departments              │
│  └─ Display: Event Details             │
│         ↓                               │
│  Review Event                          │
│  ├─ Check: HOD already approved       │
│  ├─ Check: Cross-dept conflicts       │
│  ├─ Check: Overall feasibility        │
│  └─ Decision                          │
│         ↓                               │
│     ┌───┴────┐                         │
│     │        │                         │
│ [APPROVE] [REJECT]                    │
│     │        │                         │
│     ↓        ↓                         │
│ Move to   Store                        │
│ PENDING_  Reason                      │
│ HEAD      & REJECT                    │
│                                         │
└─────────────────────────────────────────┘
```

### InstitutionalHead

```
┌──────────────────────────────────────────┐
│ InstitutionalHead Workflow               │
├──────────────────────────────────────────┤
│                                          │
│  [Dashboard] - Final Approval Events    │
│  ├─ Filter: PENDING_HEAD                │
│  ├─ Show: All institutions events       │
│  └─ Display: Event Details              │
│         ↓                                │
│  Review & Validate Allocation           │
│  ├─ HOD approved? YES                   │
│  ├─ Dean approved? YES                  │
│  ├─ Check: Venue maintenance            │
│  ├─ Check: Capacity ≥ Participants      │
│  ├─ Check: Time conflicts?              │
│  └─ Decision                            │
│         ↓                                │
│   ┌─────┴──────────────┐                │
│   │                    │                │
│ [APPROVE]         [REJECT]             │
│   │                    │                │
│   │              Store Reason           │
│   │              & REJECT Event         │
│   │                    │                │
│   ↓                    ↓                │
│ Mark APPROVED      Mark REJECTED        │
│ & Allocate Venue   (Conflict)           │
│                                          │
│ Venue now LOCKED                        │
│ for event date/time                     │
│                                          │
└──────────────────────────────────────────┘
```

### AdminITC

```
┌─────────────────────────────────────────┐
│ AdminITC Workflow                       │
├─────────────────────────────────────────┤
│                                         │
│  [Venue Management Dashboard]           │
│  ├─ List all venues                    │
│  ├─ Add new venue                      │
│  ├─ Update venue details               │
│  ├─ Delete venue (if no active events) │
│  └─ Toggle maintenance                 │
│                                         │
│  [Venue Details]                       │
│  ├─ Name                               │
│  ├─ Capacity                           │
│  ├─ Current bookings                   │
│  ├─ Maintenance status                 │
│  └─ [Edit] [Toggle Maintenance] [Delete]
│                                         │
│  Note: NO approval authority           │
│        Cannot affect event workflow    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 🚨 Conflict Detection Flow

```
┌───────────────────────────────────┐
│ InstitutionalHead Approval        │
│ (Final Stage)                     │
└─────────────┬─────────────────────┘
              │
              ▼
    ┌─────────────────────┐
    │ Trigger Allocation  │
    │ Validation          │
    └─────────────────────┘
              │
       ┌──────┴──────┬──────────┬─────────┐
       │             │          │         │
       ▼             ▼          ▼         ▼
   ┌──────┐    ┌──────────┐ ┌────────┐ ┌────────┐
   │Check │    │  Check   │ │ Check  │ │ Check  │
   │Venue │    │ Capacity │ │  Time  │ │ Status │
   │Maint.│    │          │ │Conflict│ │        │
   └───┬──┘    └────┬─────┘ └───┬────┘ └───┬────┘
       │            │           │         │
    Under        Exceeds      Overlap   Other
   Maint?        Capacity?    Time?     Issues?
    (YES)        (YES)        (YES)     (YES)
       │            │           │         │
       └────────────┴───────────┴─────────┘
                   │
              CONFLICT
              DETECTED
                   │
    ┌──────────────▼──────────────┐
    │ Return Rejection Reason:    │
    ├─────────────────────────────┤
    │ • Venue under maintenance   │
    │ • Exceeds venue capacity    │
    │ • Time slot conflict        │
    │ • Other specific issue      │
    └─────────────┬────────────────┘
                  │
    ┌─────────────▼─────────────┐
    │ Event Status: REJECTED    │
    │ Rejection Reason: STORED  │
    │ Notify: EventCoordinator  │
    └───────────────────────────┘
```

---

## 📊 Data Flow: Create to Complete

```
┌──────────────────────────────────────────────────────────┐
│ 1. CREATION PHASE                                        │
├──────────────────────────────────────────────────────────┤
│ EventCoordinator → POST /api/createEvent                │
│ ├─ Data: Title, Dept, Participants, Venue, Time        │
│ ├─ Validation: Role check, Venue exists                 │
│ └─ Result: Event created with PENDING_HOD status       │
└──────────┬───────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────┐
│ 2. HOD APPROVAL PHASE                                    │
├──────────────────────────────────────────────────────────┤
│ HOD → POST /api/approveEvent                            │
│ ├─ Validation: Role is HOD, Status is PENDING_HOD       │
│ ├─ Record: Approval(eventId, HOD, true)                 │
│ └─ Result: Event moves to PENDING_DEAN                  │
└──────────┬───────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────┐
│ 3. DEAN APPROVAL PHASE                                   │
├──────────────────────────────────────────────────────────┤
│ Dean → POST /api/approveEvent                           │
│ ├─ Validation: Role is Dean, Status is PENDING_DEAN     │
│ ├─ Record: Approval(eventId, Dean, true)                │
│ └─ Result: Event moves to PENDING_HEAD                  │
└──────────┬───────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────┐
│ 4. INSTITUTIONAL HEAD FINAL PHASE                        │
├──────────────────────────────────────────────────────────┤
│ InstitutionalHead → POST /api/approveEvent             │
│ ├─ Validation: Role is InstitutionalHead               │
│ ├─ Call: validateAllocation()                           │
│ │  ├─ Check maintenance status                         │
│ │  ├─ Check capacity                                   │
│ │  ├─ Check time conflicts                             │
│ │  └─ Return: {hasConflict: boolean, reason: string}  │
│ ├─ If CONFLICT:                                        │
│ │  ├─ Status → REJECTED                               │
│ │  ├─ Record: Approval(..., false, reason)             │
│ │  └─ Event BLOCKED                                    │
│ ├─ If NO CONFLICT:                                     │
│ │  ├─ Status → APPROVED                               │
│ │  ├─ Record: Approval(..., true, null)                │
│ │  └─ Event ALLOCATED                                  │
│ └─ Result: Event ready or rejected                     │
└──────────┬───────────────────────────────────────────────┘
           │
    ┌──────┴──────┐
    │             │
┌───▼──┐      ┌───▼─────┐
│Reject│      │Approved │
│Event │      │Event    │
│  ❌  │      │  ✅     │
└───┬──┘      └───┬─────┘
    │            │
    │       ┌────▼─────────────────┐
    │       │ 5. RUNNING PHASE     │
    │       ├──────────────────────┤
    │       │ EventCoordinator →   │
    │       │ POST /updateEventStatus
    │       │ ├─ Status: RUNNING   │
    │       │ └─ Venue: LOCKED     │
    │       └────┬─────────────────┘
    │            │
    │       ┌────▼─────────────────┐
    │       │ 6. COMPLETION PHASE  │
    │       ├──────────────────────┤
    │       │ EventCoordinator →   │
    │       │ POST /updateEventStatus
    │       │ ├─ Status: COMPLETED │
    │       │ ├─ Venue: RELEASED   │
    │       │ └─ Available again   │
    │       └────────────────────┘
    │
    └─→ [Modification Option]
        ├─ Change details
        ├─ Reset to PENDING_HOD
        └─ Restart workflow
```

---

## 🔐 Security & Validation Layers

```
┌─────────────────────────────────────────────────┐
│          REQUEST ARRIVES AT API                 │
├─────────────────────────────────────────────────┤
│                                                 │
│ ┌─────────────────────────────────────────┐   │
│ │ Layer 1: AUTHENTICATION                 │   │
│ ├─────────────────────────────────────────┤   │
│ │ ✓ User exists in database               │   │
│ │ ✓ User is valid                         │   │
│ │ ✓ Continue or Reject                    │   │
│ └─────────────────────────────────────────┘   │
│                   │                            │
│                   ▼                            │
│ ┌─────────────────────────────────────────┐   │
│ │ Layer 2: AUTHORIZATION                  │   │
│ ├─────────────────────────────────────────┤   │
│ │ ✓ User role allows this action          │   │
│ │ ✓ User stage matches event stage        │   │
│ │ ✓ No level skipping                     │   │
│ │ ✓ Continue or Reject                    │   │
│ └─────────────────────────────────────────┘   │
│                   │                            │
│                   ▼                            │
│ ┌─────────────────────────────────────────┐   │
│ │ Layer 3: INPUT VALIDATION               │   │
│ ├─────────────────────────────────────────┤   │
│ │ ✓ Required fields present               │   │
│ │ ✓ Data types correct                    │   │
│ │ ✓ Values within constraints             │   │
│ │ ✓ Continue or Reject                    │   │
│ └─────────────────────────────────────────┘   │
│                   │                            │
│                   ▼                            │
│ ┌─────────────────────────────────────────┐   │
│ │ Layer 4: BUSINESS LOGIC VALIDATION      │   │
│ ├─────────────────────────────────────────┤   │
│ │ ✓ Venue allocation (if applicable)      │   │
│ │ ✓ Capacity checks                       │   │
│ │ ✓ Time conflict detection               │   │
│ │ ✓ Maintenance status                    │   │
│ │ ✓ Continue or Reject with reason        │   │
│ └─────────────────────────────────────────┘   │
│                   │                            │
│                   ▼                            │
│ ┌─────────────────────────────────────────┐   │
│ │ Layer 5: DATABASE CONSTRAINTS           │   │
│ ├─────────────────────────────────────────┤   │
│ │ ✓ Primary key unique                    │   │
│ │ ✓ Foreign keys valid                    │   │
│ │ ✓ Unique constraints checked            │   │
│ │ ✓ Continue or Rollback                  │   │
│ └─────────────────────────────────────────┘   │
│                   │                            │
│                   ▼                            │
│ ┌─────────────────────────────────────────┐   │
│ │ ✅ REQUEST APPROVED & PROCESSED         │   │
│ │ ✅ RESPONSE SENT TO CLIENT              │   │
│ └─────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📊 Entity Relationship Diagram

```
┌─────────────┐         ┌──────────────┐
│   User      │         │    Venue     │
├─────────────┤         ├──────────────┤
│ id (PK)     │         │ id (PK)      │
│ name        │         │ name (UQ)    │
│ role (Enum) │         │ capacity     │
│ department  │         │ isMaint.     │
└──────┬──────┘         └────────┬─────┘
       │                         │
       │ (1)                (1) │
       │                        │
       │ createdBy         hosts│
       │ (M)                    │(M)
       │                        │
       └────────┐     ┌─────────┘
                │     │
         ┌──────▼─────▼──────┐
         │     Event         │
         ├───────────────────┤
         │ id (PK)           │
         │ title             │
         │ department        │
         │ participantCount  │
         │ venueId (FK)      │
         │ startTime         │
         │ endTime           │
         │ status (Enum)     │
         │ rejectionReason   │
         │ createdById (FK)  │
         └────────┬──────────┘
                  │
                  │ tracks (1:M)
                  │
         ┌────────▼──────────┐
         │   Approval        │
         ├───────────────────┤
         │ id (PK)           │
         │ eventId (FK)      │
         │ role (Enum)       │
         │ approved (bool?)  │
         │ reason            │
         │ UQ(eventId,role)  │
         └───────────────────┘
```

---

This comprehensive architecture documentation provides clarity on system design,
workflows, and data flow for the entire IERM system.


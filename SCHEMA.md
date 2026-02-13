# Database Schema Reference

## Overview

IERM uses PostgreSQL with Prisma ORM. This document describes the complete data model.

---

## Tables

### 1. User Table

Stores user accounts and their roles.

```sql
CREATE TABLE "User" (
  id        STRING PRIMARY KEY,
  name      STRING NOT NULL,
  role      ENUM NOT NULL,
  department STRING NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
)
```

**Fields:**
- `id` (String): Unique identifier (CUID)
- `name` (String): Full name
- `role` (Enum): `EventCoordinator | HOD | Dean | InstitutionalHead | AdminITC`
- `department` (String): Department/unit name
- `createdAt` (DateTime): Account creation timestamp
- `updatedAt` (DateTime): Last update timestamp

**Indexes:**
- Primary key on `id`

**Relationships:**
- One-to-Many: Event (via createdById)

**Example Data:**
```json
{
  "id": "user_001",
  "name": "Dr. Rajesh Kumar",
  "role": "HOD",
  "department": "Computer Science",
  "createdAt": "2024-02-01T10:00:00Z",
  "updatedAt": "2024-02-01T10:00:00Z"
}
```

---

### 2. Venue Table

Stores venue/location information.

```sql
CREATE TABLE "Venue" (
  id                 STRING PRIMARY KEY,
  name               STRING UNIQUE NOT NULL,
  capacity           INTEGER NOT NULL,
  isUnderMaintenance BOOLEAN DEFAULT FALSE,
  createdAt          TIMESTAMP DEFAULT NOW(),
  updatedAt          TIMESTAMP DEFAULT NOW()
)
```

**Fields:**
- `id` (String): Unique identifier (CUID)
- `name` (String): Venue name (must be unique)
- `capacity` (Integer): Maximum participant count
- `isUnderMaintenance` (Boolean): Availability status
- `createdAt` (DateTime): Creation timestamp
- `updatedAt` (DateTime): Last update timestamp

**Constraints:**
- `capacity` must be > 0
- `name` is unique (enforced by database)

**Indexes:**
- Primary key on `id`
- Unique constraint on `name`

**Relationships:**
- One-to-Many: Event (via venueId)

**Example Data:**
```json
{
  "id": "venue_001",
  "name": "Main Auditorium",
  "capacity": 500,
  "isUnderMaintenance": false,
  "createdAt": "2024-01-15T08:00:00Z",
  "updatedAt": "2024-01-15T08:00:00Z"
}
```

---

### 3. Event Table

Stores event information and approval status.

```sql
CREATE TABLE "Event" (
  id              STRING PRIMARY KEY,
  title           STRING NOT NULL,
  department      STRING NOT NULL,
  participantCount INTEGER NOT NULL,
  venueId         STRING NULLABLE,
  startTime       TIMESTAMP NOT NULL,
  endTime         TIMESTAMP NOT NULL,
  status          ENUM DEFAULT 'PENDING_HOD',
  rejectionReason STRING NULLABLE,
  createdById     STRING NOT NULL,
  createdAt       TIMESTAMP DEFAULT NOW(),
  updatedAt       TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (venueId) REFERENCES "Venue"(id),
  FOREIGN KEY (createdById) REFERENCES "User"(id)
)
```

**Fields:**
- `id` (String): Unique identifier (CUID)
- `title` (String): Event name
- `department` (String): Organizing department
- `participantCount` (Integer): Expected participants
- `venueId` (String, FK): Reference to Venue
- `startTime` (DateTime): Event start time
- `endTime` (DateTime): Event end time
- `status` (Enum): Current approval stage
- `rejectionReason` (String, nullable): Reason if rejected
- `createdById` (String, FK): Event creator (EventCoordinator)
- `createdAt` (DateTime): Creation timestamp
- `updatedAt` (DateTime): Last update timestamp

**Status Enum Values:**
- `PENDING_HOD` - Awaiting HOD approval
- `PENDING_DEAN` - Awaiting Dean approval
- `PENDING_HEAD` - Awaiting Institutional Head approval
- `APPROVED` - Fully approved and allocated
- `REJECTED` - Rejected at some stage
- `RUNNING` - Event currently happening
- `COMPLETED` - Event finished

**Constraints:**
- `participantCount` must be > 0
- `startTime` must be < `endTime`
- `createdById` must reference valid User
- `venueId` must reference valid Venue (if not null)

**Indexes:**
- Primary key on `id`
- Foreign key on `createdById`
- Foreign key on `venueId`
- Composite index: (status, createdAt) - for queries by status

**Relationships:**
- Many-to-One: User (via createdById)
- Many-to-One: Venue (via venueId)
- One-to-Many: Approval (via eventId)

**Example Data:**
```json
{
  "id": "event_001",
  "title": "Annual Tech Conference",
  "department": "Computer Science",
  "participantCount": 250,
  "venueId": "venue_001",
  "startTime": "2024-03-15T09:00:00Z",
  "endTime": "2024-03-15T17:00:00Z",
  "status": "PENDING_DEAN",
  "rejectionReason": null,
  "createdById": "user_001",
  "createdAt": "2024-02-20T08:00:00Z",
  "updatedAt": "2024-02-20T09:15:00Z"
}
```

---

### 4. Approval Table

Tracks approval decisions at each stage.

```sql
CREATE TABLE "Approval" (
  id        STRING PRIMARY KEY,
  eventId   STRING NOT NULL,
  role      ENUM NOT NULL,
  approved  BOOLEAN NULLABLE,
  reason    STRING NULLABLE,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (eventId) REFERENCES "Event"(id) ON DELETE CASCADE,
  UNIQUE (eventId, role)
)
```

**Fields:**
- `id` (String): Unique identifier (CUID)
- `eventId` (String, FK): Reference to Event
- `role` (Enum): Role that approved/rejected
- `approved` (Boolean, nullable): true/false/null (pending)
- `reason` (String, nullable): Reason if rejected
- `createdAt` (DateTime): Decision timestamp
- `updatedAt` (DateTime): Last update timestamp

**Role Enum Values:**
- `EventCoordinator`
- `HOD`
- `Dean`
- `InstitutionalHead`
- `AdminITC`

**Constraints:**
- `eventId` must reference valid Event
- Composite unique constraint: (eventId, role) - only one approval per event per role
- ON DELETE CASCADE - deletes approvals when event is deleted

**Indexes:**
- Primary key on `id`
- Foreign key on `eventId`
- Unique constraint on (eventId, role)

**Relationships:**
- Many-to-One: Event (via eventId)

**Example Data:**
```json
{
  "id": "approval_001",
  "eventId": "event_001",
  "role": "HOD",
  "approved": true,
  "reason": null,
  "createdAt": "2024-02-20T10:30:00Z",
  "updatedAt": "2024-02-20T10:30:00Z"
}
```

```json
{
  "id": "approval_002",
  "eventId": "event_001",
  "role": "Dean",
  "approved": false,
  "reason": "Conflicting with faculty meeting",
  "createdAt": "2024-02-20T11:00:00Z",
  "updatedAt": "2024-02-20T11:00:00Z"
}
```

---

## Relationships

### Entity Relationship Diagram

```
User (1) -------- (*) Event
         createdBy

Venue (1) -------- (*) Event
          hosts

Event (1) -------- (*) Approval
         tracks
```

### Detailed Relationships

1. **User → Event**
   - One User can create many Events
   - Each Event has one creator (createdById)
   - Relationship name: `createdBy`

2. **Venue → Event**
   - One Venue can host many Events
   - Each Event uses one Venue (nullable - venue assigned during approval)
   - Relationship name: `hosts`

3. **Event → Approval**
   - One Event can have many Approvals
   - Multiple roles can approve same event
   - Relationship name: `approvals`

---

## Enums

### Role Enum
```prisma
enum Role {
  EventCoordinator
  HOD
  Dean
  InstitutionalHead
  AdminITC
}
```

**Hierarchy:**
```
EventCoordinator (creates)
        ↓
       HOD (first approval)
        ↓
       Dean (second approval)
        ↓
  InstitutionalHead (final approval)
        ↓
    AdminITC (manages venues, no approval authority)
```

### EventStatus Enum
```prisma
enum EventStatus {
  PENDING_HOD
  PENDING_DEAN
  PENDING_HEAD
  APPROVED
  REJECTED
  RUNNING
  COMPLETED
}
```

**Status Flow:**
```
PENDING_HOD
     ↓
PENDING_DEAN
     ↓
PENDING_HEAD
     ↓
  APPROVED ← → REJECTED
     ↓
  RUNNING
     ↓
COMPLETED
```

---

## Queries & Indexes

### Common Queries

**1. Get events for a user to approve**
```sql
SELECT * FROM "Event"
WHERE status = 'PENDING_HOD'
AND department = 'Computer Science'
ORDER BY createdAt DESC;
```

**Recommended Index:**
```sql
CREATE INDEX idx_event_status_dept ON "Event"(status, department);
```

**2. Check venue availability**
```sql
SELECT * FROM "Event"
WHERE venueId = 'venue_001'
AND status IN ('APPROVED', 'RUNNING')
AND startTime < '2024-03-15T17:00:00'
AND endTime > '2024-03-15T09:00:00';
```

**Recommended Index:**
```sql
CREATE INDEX idx_event_venue_time ON "Event"(venueId, startTime, endTime)
WHERE status IN ('APPROVED', 'RUNNING');
```

**3. Get event approvals**
```sql
SELECT * FROM "Approval"
WHERE eventId = 'event_001'
ORDER BY createdAt ASC;
```

**Recommended Index:**
```sql
CREATE INDEX idx_approval_event ON "Approval"(eventId);
```

---

## Constraints & Validation

### Database Level

**User Table:**
- `name`: NOT NULL, VARCHAR(255)
- `role`: NOT NULL, CHECK role IN enum values
- `department`: NOT NULL, VARCHAR(255)

**Venue Table:**
- `name`: NOT NULL, UNIQUE, VARCHAR(255)
- `capacity`: NOT NULL, INTEGER CHECK capacity > 0
- `isUnderMaintenance`: BOOLEAN DEFAULT FALSE

**Event Table:**
- `title`: NOT NULL, VARCHAR(500)
- `department`: NOT NULL, VARCHAR(255)
- `participantCount`: NOT NULL, INTEGER CHECK participantCount > 0
- `startTime`: NOT NULL, TIMESTAMP CHECK startTime < endTime
- `endTime`: NOT NULL, TIMESTAMP
- `status`: NOT NULL, DEFAULT 'PENDING_HOD'
- `createdById`: NOT NULL, FOREIGN KEY

**Approval Table:**
- `eventId`: NOT NULL, FOREIGN KEY
- `role`: NOT NULL, CHECK role IN enum values
- UNIQUE(eventId, role)

### Application Level (Prisma Validation)

1. **Approval Stage Validation**
   - Only correct role can approve at current stage
   - Cannot skip approval levels

2. **Allocation Validation**
   - Venue capacity >= participantCount
   - Venue not under maintenance
   - No time slot conflicts

3. **Status Transition Validation**
   - Can only transition to valid next status
   - Cannot modify once COMPLETED

---

## Data Integrity

### Foreign Key Constraints

1. **Event.createdById → User.id**
   - ON DELETE: Would prevent deletion (restrict)
   - Ensure EventCoordinator exists before creating event

2. **Event.venueId → Venue.id**
   - ON DELETE: SET NULL
   - Event can exist without venue (during approval)

3. **Approval.eventId → Event.id**
   - ON DELETE: CASCADE
   - Deleting event deletes all approvals

### Uniqueness Constraints

1. **Venue.name** - Unique across system
2. **Approval.(eventId, role)** - One approval record per role per event

---

## Backups & Maintenance

### Recommended Backup Strategy

1. **Frequency**: Daily automated backups
2. **Retention**: 30 days minimum
3. **Testing**: Test restore monthly

### Maintenance Tasks

1. **Update Statistics**
   ```sql
   VACUUM ANALYZE;
   ```

2. **Check Index Usage**
   ```sql
   SELECT * FROM pg_stat_user_indexes;
   ```

3. **Monitor Table Sizes**
   ```sql
   SELECT 
     schemaname,
     tablename,
     pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
   FROM pg_tables
   WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
   ```

---

## Migration Guide

### Adding New Field

```prisma
model Event {
  // ... existing fields
  notes String? // nullable field
}
```

Then:
```bash
npx prisma migrate dev --name add_event_notes
```

### Removing Field

```prisma
// Remove from schema, then
npx prisma migrate dev --name remove_event_notes
```

### Renaming Field

```bash
npx prisma migrate dev --name rename_field
```

---

## Performance Tips

1. **Use Pagination**
   ```prisma
   const events = await prisma.event.findMany({
     take: 20,
     skip: 0,
     orderBy: { createdAt: 'desc' }
   });
   ```

2. **Include Relations Selectively**
   ```prisma
   const event = await prisma.event.findUnique({
     where: { id: 'event_001' },
     include: {
       venue: true,
       approvals: true
     }
   });
   ```

3. **Use select for large datasets**
   ```prisma
   const events = await prisma.event.findMany({
     select: {
       id: true,
       title: true,
       status: true
     }
   });
   ```

---

## Example Queries

### Get pending events for HOD
```prisma
const pending = await prisma.event.findMany({
  where: {
    status: 'PENDING_HOD',
    department: 'Computer Science'
  },
  include: {
    createdBy: true,
    venue: true
  },
  orderBy: { createdAt: 'desc' }
});
```

### Check venue conflict
```prisma
const conflicts = await prisma.event.findMany({
  where: {
    venueId: 'venue_001',
    status: { in: ['APPROVED', 'RUNNING'] },
    AND: [
      { startTime: { lt: endTime } },
      { endTime: { gt: startTime } }
    ]
  }
});
```

### Get approval history
```prisma
const approvals = await prisma.approval.findMany({
  where: { eventId: 'event_001' },
  orderBy: { createdAt: 'asc' }
});
```

---

## Schema Version

- **Current Version**: 1.0.0
- **Last Updated**: 2024-02-20
- **Compatible With**: Prisma 5.7+, PostgreSQL 12+


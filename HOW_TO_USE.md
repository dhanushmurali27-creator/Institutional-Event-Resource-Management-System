# 🚀 HOW TO USE YOUR UPDATED SYSTEM

**Last Updated**: February 13, 2026  
**System Version**: 3.0 - Complete Workflow Edition

---

## 🎯 Quick Start

### 1. Start the Development Server
```bash
cd "c:\Users\reddy\OneDrive\Desktop\Institutional Event Resource Management System"
npm run dev
```

The server will start on: **http://localhost:3000/**

### 2. Demo Credentials

Use these to log in and test workflows:

```
EVENT COORDINATOR:
Email: coordinator@institution.com
Password: password123
Can: Create events, request resources, modify rejected events

HOD:
Email: hod@institution.com
Password: password123
Can: Approve/reject department events, view department occupancy

DEAN:
Email: dean@institution.com
Password: password123
Can: Approve/reject school events, resolve conflicts

INSTITUTIONAL HEAD:
Email: head@institution.com
Password: password123
Can: Final approval with allocation validation, view all occupancy

ADMIN/ITC:
Email: admin@institution.com
Password: password123
Can: Manage resources, view full system
```

---

## 📊 Complete Workflow Example

### Step 1: EventCoordinator Creates an Event

**Dashboard → "New Event" → Fill Form:**

```
Title: Annual Tech Summit
Description: Celebrating technology innovations
Department: Engineering
Participant Count: 250
Venue: Main Auditorium (capacity 300)
Start Time: 2024-03-15 09:00 AM
End Time: 2024-03-15 05:00 PM

Resources Requested:
✅ Equipment - Projector (MANDATORY)
✅ Equipment - Sound System (MANDATORY)
✅ Food - Catering (MANDATORY)
☐ Facility - WiFi Hotspots (OPTIONAL)
```

**API Call (if testing directly):**
```bash
curl -X POST http://localhost:3000/api/createEvent \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Annual Tech Summit",
    "description": "Celebrating technology innovations",
    "department": "Engineering",
    "participantCount": 250,
    "venueId": "venue_001",
    "venueType": "Auditorium with AV",
    "location": "Building A, Floor 3",
    "startTime": "2024-03-15T09:00:00Z",
    "endTime": "2024-03-15T17:00:00Z",
    "userId": "ec_user_001",
    "resourceRequests": [
      {
        "resourceType": "equipment",
        "resourceName": "Projector",
        "isMandatory": true,
        "quantity": 1
      },
      {
        "resourceType": "equipment",
        "resourceName": "Sound System",
        "isMandatory": true,
        "quantity": 1
      },
      {
        "resourceType": "food",
        "resourceName": "Catering",
        "isMandatory": true,
        "quantity": 250
      }
    ]
  }'
```

**Result:**
- Event created with status: `PENDING_HOD`
- Resource requests attached: `3 (2 mandatory, 1 optional)`
- Awaiting: HOD approval
- ✅ All validations passed

---

### Step 2: HOD Reviews and Approves

**HOD Dashboard → Pending Events → Tech Summit → "Approve"**

**Form:**
```
Event: Annual Tech Summit
Department: Engineering
Participants: 250
Resources: 3 requested

Review:
□ Resources available? Yes
□ Department budget ok? Yes

Optional Notes: "Looks good, can provide all equipment"

[APPROVE BUTTON]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/approveEvent \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "hod_user_001",
    "notesForModification": "Looks good, can provide all equipment"
  }'
```

**Result:**
- Status changed: `PENDING_HOD` → `PENDING_DEAN`
- Next step: Dean review
- Notification: "Event approved by HOD, sent to Dean"
- ✅ Approval recorded

---

### Step 3: Dean Reviews and Approves

**Dean Dashboard → Pending Events → Tech Summit → "Approve"**

**Form:**
```
Event: Annual Tech Summit
Department: Engineering
Scope: School-wide impact? Medium

Review:
□ Aligns with school initiatives? Yes
□ No conflicts with other events? Yes

[APPROVE BUTTON]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/approveEvent \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "dean_user_001"
  }'
```

**Result:**
- Status changed: `PENDING_DEAN` → `PENDING_HEAD`
- Next step: InstitutionalHead final approval & validation
- Notification: "Event approved by Dean, awaiting Institutional Head approval"
- ✅ Approval recorded

---

### Step 4: InstitutionalHead Final Approval + Allocation

**InstitutionalHead Dashboard → Pending Events → Tech Summit → "Approve"**

**System performs validation:**
```
✓ Check 1: Venue maintenance? NO (venue is ready)
✓ Check 2: Capacity check? 250 ≤ 300 (OK)
✓ Check 3: Time conflicts? NO (no other events 09:00-17:00)
✓ Check 4: Resources available? YES (projector, sound, catering available)

Result: ALL VALIDATIONS PASSED ✅
```

**Form:**
```
Event: Annual Tech Summit
Status: Ready for Allocation

Validation Results:
✓ Venue: Main Auditorium available
✓ Capacity: 250/300
✓ Time: 09:00-17:00 clear
✓ Resources: All available

[APPROVE & ALLOCATE BUTTON]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/approveEvent \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "head_user_001"
  }'
```

**Result:**
- Status changed: `PENDING_HEAD` → `APPROVED` ✅
- Resources allocated automatically
- Venue reserved
- Event ready for execution
- Notification: "Event approved and allocated successfully"
- ✅ Event now LIVE

---

### Step 5: EventCoordinator Executes Event

**EventCoordinator Dashboard → My Events → Tech Summit**

**Option 1: Mark RUNNING (when event starts)**
```bash
curl -X POST http://localhost:3000/api/updateEventStatus \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "ec_user_001",
    "status": "RUNNING"
  }'
```

**Result:**
- Status: `RUNNING`
- Resources: In use
- Timeline: Real-time updates

**Option 2: Mark COMPLETED (when event ends)**
```bash
curl -X POST http://localhost:3000/api/updateEventStatus \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "ec_user_001",
    "status": "COMPLETED"
  }'
```

**Result:**
- Status: `COMPLETED`
- Resources: Released back to inventory
- Occupancy: Updated
- ✅ Event archived

---

## ❌ Rejection Workflow Example

### Scenario: HOD Rejects Due to Venue Issue

**HOD Dashboard → Event → Reject**

**Form:**
```
Rejection Reason: "Requested participant count (250) exceeds 
                   available venue capacity (200). Please 
                   select a larger venue or reduce participants."

[REJECT BUTTON]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/rejectEvent \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "hod_user_001",
    "reason": "Requested participant count exceeds available venue capacity"
  }'
```

**Result:**
- Status: `REJECTED`
- rejectionLevel: `"HOD"`
- rejectionReason: Recorded and visible
- Notification sent to EventCoordinator
- ✅ Event waiting for modification

---

## 📝 Modification Workflow

### EventCoordinator Modifies Rejected Event

**EventCoordinator Dashboard → Rejected Events → Tech Summit**

**View Rejection:**
```
Status: REJECTED
Rejected By: HOD
Reason: "Participant count exceeds available venue capacity"

Options:
[MODIFY AND RESUBMIT] [VIEW DETAILS]
```

**Modification Form:**
```
Original Venue: Main Auditorium (200 capacity)
New Venue: Convention Center (500 capacity)

Original Participants: 250
New Participants: 250

Changes:
✓ Venue changed: Main Auditorium → Convention Center
✓ Capacity now: 500 (sufficient for 250)

Reason: "Switched to larger venue to accommodate all participants"

[SUBMIT MODIFICATION]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/modifyEvent \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_123",
    "userId": "ec_user_001",
    "changeDetails": {
      "venueId": {
        "from": "venue_001",
        "to": "venue_002"
      },
      "participantCount": {
        "from": 250,
        "to": 250
      }
    },
    "reason": "Switched to larger venue to accommodate all participants"
  }'
```

**Result:**
- Status: `MODIFICATION_PENDING_HOD`
- ALL previous approvals: **CLEARED** ✅
- Fresh approval records: **CREATED** ✅
- Modification record: **AUDITED** ✅
- Notification: "Event re-entered workflow from HOD level"

**What Happens Next:**
- HOD reviews AGAIN (fresh evaluation)
- If approved → PENDING_DEAN
- Dean reviews AGAIN (fresh evaluation)
- If approved → PENDING_HEAD
- InstitutionalHead validates new venue
- If all good → APPROVED ✅

---

## 📊 Viewing Occupancy

### EventCoordinator Views Own Events Occupancy

**Dashboard → My Occupancy**

```bash
curl "http://localhost:3000/api/getOccupancy?userId=ec_user_001"
```

**Response:**
```json
{
  "userRole": "EventCoordinator",
  "venueOccupancy": [
    {
      "venueName": "Main Auditorium",
      "capacity": 300,
      "occupiedBy": [
        {
          "title": "Annual Tech Summit",
          "participantCount": 250,
          "startTime": "2024-03-15T09:00:00Z",
          "endTime": "2024-03-15T17:00:00Z"
        }
      ],
      "totalParticipants": 250,
      "availableCapacity": 50
    }
  ],
  "resourceOccupancy": [
    {
      "resourceName": "Projector",
      "type": "equipment",
      "totalCapacity": 3,
      "currentlyAllocated": 1,
      "availableCapacity": 2
    }
  ]
}
```

### HOD Views Department Occupancy

```bash
curl "http://localhost:3000/api/getOccupancy?userId=hod_user_001"
```

**Response:** Shows all Engineering department events and occupancy

### Dean Views School-Wide Occupancy

```bash
curl "http://localhost:3000/api/getOccupancy?userId=dean_user_001"
```

**Response:** Shows all school events and resource occupancy

### InstitutionalHead Views Institution-Wide

```bash
curl "http://localhost:3000/api/getOccupancy?userId=head_user_001"
```

**Response:** Shows ALL events and full occupancy picture

---

## 🔧 Resource Management (AdminITC)

### AdminITC Creates Resource

**Admin Dashboard → Resources → "Add Resource"**

```
Resource Type: Equipment
Resource Name: 4K Conference Projector
Description: 4K resolution, 5000 lumens, network-enabled
Total Capacity: 3

[CREATE BUTTON]
```

**API Call:**
```bash
curl -X POST http://localhost:3000/api/manageResource \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "admin_user_001",
    "action": "create",
    "name": "4K Conference Projector",
    "type": "equipment",
    "description": "4K resolution, 5000 lumens, network-enabled",
    "totalCapacity": 3
  }'
```

### AdminITC Marks Resource for Maintenance

**Admin Dashboard → Resources → Projector → "Toggle Maintenance"**

```bash
curl -X POST http://localhost:3000/api/manageResource \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "admin_user_001",
    "action": "toggle_maintenance",
    "resourceId": "res_001"
  }'
```

**Result:**
- Resource marked: `isUnderMaintenance: true`
- Cannot be allocated to new events
- Existing allocations retained
- ✅ Notification sent to affected coordinators

### AdminITC Views Resources

**Admin Dashboard → All Resources**

```bash
curl "http://localhost:3000/api/manageResource?userId=admin_user_001"
```

**Response:**
```json
{
  "resources": [
    {
      "id": "res_001",
      "name": "4K Conference Projector",
      "type": "equipment",
      "totalCapacity": 3,
      "currentlyAllocated": 2,
      "availableCapacity": 1,
      "isUnderMaintenance": false
    }
  ]
}
```

---

## ✅ Testing Checklist

Use this to verify all workflows work:

### Basic Flow
- [ ] **Create Event**: EventCoordinator creates event → Status PENDING_HOD
- [ ] **HOD Approve**: HOD approves → Status PENDING_DEAN  
- [ ] **Dean Approve**: Dean approves → Status PENDING_HEAD
- [ ] **Head Approve**: InstitutionalHead approves → Status APPROVED
- [ ] **Mark Running**: EventCoordinator marks RUNNING
- [ ] **Mark Complete**: EventCoordinator marks COMPLETED

### Rejection & Modification
- [ ] **HOD Rejects**: HOD rejects with reason → Status REJECTED
- [ ] **View Rejection**: EventCoordinator sees rejection reason
- [ ] **Modify Event**: EventCoordinator modifies → Status MODIFICATION_PENDING_HOD
- [ ] **Approvals Clear**: Verify all approvals reset
- [ ] **Re-approval**: Workflow runs again from HOD

### Occupancy
- [ ] **EventCoordinator**: Sees own events only
- [ ] **HOD**: Sees department events only
- [ ] **Dean**: Sees school events
- [ ] **InstitutionalHead**: Sees ALL events

### Resources
- [ ] **AdminITC Create**: Create new resource
- [ ] **Maintenance Toggle**: Mark under maintenance
- [ ] **View Resources**: See occupancy for all resources

### Validations
- [ ] **Capacity**: Reject if > venue capacity
- [ ] **Time Conflict**: Reject if time conflict
- [ ] **Maintenance**: Reject if venue under maintenance

---

## 📞 API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/createEvent` | POST | Create event + resources |
| `/api/getEvents` | GET | Get role-specific events |
| `/api/approveEvent` | POST | Approve event |
| `/api/rejectEvent` | POST | Reject event |
| `/api/modifyEvent` | POST | Modify rejected event |
| `/api/getOccupancy` | GET | View occupancy by role |
| `/api/requestResource` | POST | Request resource |
| `/api/manageResource` | POST/GET/DELETE | Manage resources |
| `/api/updateEventStatus` | POST | Mark running/completed |

---

## 🎯 Key Points

### Remember:
1. **Role Visibility is STRICT**
   - EventCoordinator ONLY sees their own events
   - HOD ONLY sees department events
   - Dean sees school events
   - InstitutionalHead sees ALL
   - AdminITC sees system level

2. **Modification Clears Approvals**
   - When event modified, ALL approvals deleted
   - Fresh records created
   - Workflow restarts from HOD
   - Everyone reviews again

3. **Hard Constraints**
   - Capacity cannot be overridden
   - Time conflicts blocked
   - Maintenance prevents allocation
   - Cannot skip approval levels

4. **Audit Trail**
   - Who approved (approvedBy)
   - Who rejected (rejectionLevel)
   - When modified (EventModification)
   - Complete history available

---

## 🚀 Next Steps

1. **Test all workflows** using the checklist above
2. **Build frontend components** for better UX
3. **Deploy to Vercel** when ready
4. **Train users** on new workflows
5. **Monitor system** and collect feedback

---

**System**: Institutional Event Resource Management System v3.0  
**Status**: ✅ Ready to Use  
**Support**: All workflows fully implemented and documented

Good luck! 🎉


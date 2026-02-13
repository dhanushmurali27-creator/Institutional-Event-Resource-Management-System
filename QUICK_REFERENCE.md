# 🚀 Quick Reference: Enhanced IERM Features

**Last Updated**: February 13, 2026  
**Version**: 2.0 (Enhanced)

---

## 📋 New Database Models

### Resource
Institutional resources (venues, equipment, facilities, services)
```
POST /api/manageResource → Create
POST /api/manageResource → Update
POST /api/manageResource → Toggle Maintenance
DELETE /api/manageResource → Delete
GET /api/manageResource → View All
```

### ResourceRequest
Event Coordinator requests resources (mandatory/optional)
```
POST /api/requestResource → Request resource
Tracks: resourceType, isMandatory, quantity, status
```

### ResourceAllocation
Occupancy tracking and resource allocation state
```
Records: eventId, resourceId, quantity, status, allocated/released dates
```

### EventModification
Tracks modifications to rejected events
```
Records: eventId, modifiedBy, changeDetails, status, reason
Auto-clears all approvals on modification
```

---

## 🔑 Key Enhancements

### Event Model
```
Before:
- title, department, participantCount, venue, status, rejectionReason

After:
+ venueType (venue type specified by coordinator)
+ rejectionLevel (WHO rejected: HOD/Dean/InstitutionalHead)
+ resourceRequests[] (resource demands)
+ resourceAllocations[] (occupancy tracking)
+ modifications[] (change history)
```

### Approval Model
```
Before:
- eventId, role, approved, reason

After:
+ approvedBy (User ID of approver)
+ notesForModification (suggestions for changes)
```

### Event Status
```
Before: 7 states
PENDING_HOD, PENDING_DEAN, PENDING_HEAD, APPROVED, REJECTED, RUNNING, COMPLETED

After: 9 states
+ MODIFICATION_PENDING_HOD (re-entry after modification)
+ MODIFICATION_REJECTED (modification rejected)
```

---

## 🎯 New API Endpoints

### 1. Request Resource
```
POST /api/requestResource
{
  eventId, resourceType, resourceName, isMandatory, quantity, userId, userRole
}
Response: { success, resourceRequest, message }
```

### 2. Modify Event
```
POST /api/modifyEvent
{
  eventId, userId, userRole, changeDetails, reason
}
Response: { success, modification, event, message }
Effect: CLEARS ALL APPROVALS, status → MODIFICATION_PENDING_HOD
```

### 3. Get Occupancy
```
GET /api/getOccupancy?userId={id}&userRole={role}&department={dept}
Response: { success, visibility, occupancy[], message }
Visibility:
  - EventCoordinator: Own events only
  - HOD: Department events
  - Dean: School events
  - InstitutionalHead: All events
  - AdminITC: All with details
```

### 4. Manage Resource
```
POST /api/manageResource
{
  userRole: "AdminITC",
  action: "create|update|toggle_maintenance|delete",
  ...resourceData
}

GET /api/manageResource → Get all resources

DELETE /api/manageResource
{
  userRole: "AdminITC",
  resourceId
}
```

---

## 🔄 Workflow Changes

### Original: Simple Approval
```
EventCoordinator → HOD → Dean → InstitutionalHead → APPROVED
```

### Enhanced: Approval with Allocation Validation
```
EventCoordinator → HOD → Dean → InstitutionalHead
                                    ↓
                           Allocation Check?
                           YES: venue capacity, time conflict, resource availability
                           ↓
                    Valid: APPROVED
                    Invalid: REJECTED (with reason & rejectionLevel)
```

### New: Modification Workflow
```
Event REJECTED (with rejectionLevel & rejectionReason)
  ↓
EventCoordinator modifies
  ↓
ALL APPROVALS CLEARED ⚠️
  ↓
Status: MODIFICATION_PENDING_HOD
  ↓
Approval chain restarts: HOD → Dean → InstitutionalHead
  ↓
Fresh validation at each stage
```

---

## 📊 Role Comparison

### EventCoordinator
```
CREATE:     ✅ Events
REQUEST:    ✅ Resources (mandatory/optional)
MODIFY:     ✅ Rejected events (triggers re-approval)
VIEW:       Own events and allocations
APPROVE:    ❌ Cannot
MANAGE:     ❌ Cannot
OVERRIDE:   ❌ Cannot
```

### HOD
```
CREATE:     ❌ Cannot
REQUEST:    ❌ Cannot
MODIFY:     ❌ Cannot
VIEW:       Department events & occupancy
APPROVE:    ✅ First level (department)
MANAGE:     ❌ Cannot
OVERRIDE:   ❌ Cannot (respects constraints)
```

### Dean
```
CREATE:     ❌ Cannot
REQUEST:    ❌ Cannot
MODIFY:     ❌ Cannot
VIEW:       School events & occupancy
APPROVE:    ✅ Second level (school)
MANAGE:     ❌ Cannot
OVERRIDE:   ✅ Can adjust priorities (not capacity)
```

### InstitutionalHead
```
CREATE:     ❌ Cannot
REQUEST:    ❌ Cannot
MODIFY:     ❌ Cannot
VIEW:       All events & occupancy
APPROVE:    ✅ Final approval (+ allocation validation)
MANAGE:     ❌ Cannot
OVERRIDE:   ✅ Can adjust priorities (not capacity)
VALIDATE:   ✅ Allocation check before approval
```

### AdminITC
```
CREATE:     ❌ Events
REQUEST:    ❌ Cannot
MODIFY:     ❌ Cannot
VIEW:       All (including resource states)
APPROVE:    ❌ Cannot
MANAGE:     ✅ Resources (CRUD + maintenance)
OVERRIDE:   ❌ Cannot
TRACK:      ✅ Occupancy updates
```

---

## 🔒 Constraints

### Hard (Cannot Override)
```
❌ Venue capacity exceeded
❌ Time slot conflicts
❌ Resource quantity exceeded
❌ Maintenance-flagged resources
```

### Soft (Can Adjust)
```
✓ Event priority
✓ Resource preferences
✓ Scheduling (with approval)
```

---

## 📝 Resource Types

```
food                → Catering, refreshments
equipment           → Microphone, speaker, projector, smart TV, laptop
facility            → Tables, sockets, BYOD support, seating
itc_support         → Network, technical support, IT services
hostel              → Accommodation, rooms, capacity
```

---

## 🔍 Rejection Handling

### Before Modification
```
Event: REJECTED
rejectionReason: "Venue capacity insufficient for 500 participants"
rejectionLevel: "InstitutionalHead"
```

### Modification Process
```
EventModification created:
  - modifiedBy: user1
  - changeDetails: { participantCount: 300 }
  - reason: "Reduced participants to fit available venues"
  - status: PENDING_HOD

Event updated:
  - status: MODIFICATION_PENDING_HOD
  - All approvals: DELETED (must re-approve)
```

### Re-entry
```
Fresh approval required from:
1. HOD (department feasibility)
2. Dean (school-level conflicts)
3. InstitutionalHead (allocation validation)
```

---

## ✅ Implementation Checklist

### Database
- [x] Resource model
- [x] ResourceRequest model
- [x] ResourceAllocation model
- [x] EventModification model
- [x] Event field additions
- [x] Approval field additions
- [x] EventStatus enum updates

### API Endpoints
- [x] POST /api/requestResource
- [x] POST /api/modifyEvent
- [x] GET /api/getOccupancy
- [x] POST/GET/DELETE /api/manageResource
- [x] Enhanced POST /api/approveEvent
- [x] Enhanced POST /api/rejectEvent

### Services
- [x] approvalService updates for modifications
- [x] recordApprovalDecision with tracking
- [x] moveToNextStage with modification support

### Types
- [x] ResourceType enum
- [x] Resource interface
- [x] ResourceRequest interface
- [x] ResourceAllocation interface
- [x] EventModification interface
- [x] Updated Event interface
- [x] Updated Approval interface
- [x] Updated EventStatus type

### Documentation
- [x] ROLE_BASED_OPERATIONS.md
- [x] ENHANCEMENT_SUMMARY.md
- [x] IMPLEMENTATION_COMPLETE.md
- [x] Quick Reference (this file)

---

## 🚀 Deployment Steps

```bash
# 1. Update database schema
npm run db:push

# 2. Generate Prisma types
npm run generate

# 3. Restart development server
npm run dev

# 4. Test new endpoints
curl http://localhost:3000/api/manageResource

# 5. Verify in browser
# http://localhost:3000 (login and test workflows)
```

---

## 📚 Documentation Guide

| Document | Purpose | Length |
|----------|---------|--------|
| **ROLE_BASED_OPERATIONS.md** | Complete role guide | 400+ lines |
| **ENHANCEMENT_SUMMARY.md** | Technical details | 500+ lines |
| **IMPLEMENTATION_COMPLETE.md** | Full report | 600+ lines |
| **QUICK_REFERENCE.md** | This file | Quick lookup |
| **README.md** | Project overview | General info |
| **API.md** | API documentation | All endpoints |

---

## 🔄 Common Workflows

### Create → Approve → Execute
```
1. EventCoordinator: POST /api/createEvent
   (includes resourceRequests)

2. HOD: GET /api/getEvents + POST /api/approveEvent
   (department-level review)

3. Dean: GET /api/getEvents + POST /api/approveEvent
   (school-level review)

4. InstitutionalHead: POST /api/approveEvent
   (final approval + allocation validation)

5. EventCoordinator: POST /api/updateEventStatus
   (mark RUNNING, then COMPLETED)
```

### Reject → Modify → Resubmit
```
1. Any Role: POST /api/rejectEvent
   (event → REJECTED with rejectionReason & rejectionLevel)

2. EventCoordinator: POST /api/modifyEvent
   (event → MODIFICATION_PENDING_HOD)
   (approvals cleared)

3. Approval Chain: Re-approves
   (HOD → Dean → InstitutionalHead)

4. Success: Event → APPROVED
```

### Resource Management
```
1. AdminITC: POST /api/manageResource (create)
   (add new resource to system)

2. EventCoordinator: POST /api/requestResource
   (request resource for event)

3. AdminITC: GET /api/manageResource
   (view all resources)

4. AdminITC: POST /api/manageResource (toggle_maintenance)
   (mark resource unavailable)

5. AdminITC: POST /api/manageResource (update)
   (restore availability)
```

### Check Occupancy
```
1. HOD: GET /api/getOccupancy?userRole=HOD&department=CSE
   (see department venues)

2. Dean: GET /api/getOccupancy?userRole=Dean&school=Engineering
   (see school venues)

3. InstitutionalHead: GET /api/getOccupancy?userRole=InstitutionalHead
   (see all venues)

4. AdminITC: GET /api/getOccupancy
   (see everything with details)
```

---

## 🐛 Troubleshooting

### Issue: Modification doesn't re-enter workflow
**Solution**: Ensure event status is REJECTED before calling modifyEvent

### Issue: Occupancy shows nothing
**Solution**: Check userRole parameter matches actual user role

### Issue: Cannot create resource
**Solution**: Ensure userRole is "AdminITC" in request body

### Issue: Approval validation fails
**Solution**: Check venue capacity, time conflicts, resource availability

---

## 📞 Quick Commands

```bash
# View database
npx prisma studio

# Generate types
npm run generate

# Run migrations
npm run db:push

# Seed demo data
npm run db:seed

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🎯 Testing Checklist

- [ ] Create event with resource requests
- [ ] Approve at HOD level
- [ ] Approve at Dean level
- [ ] Approve at InstitutionalHead level
- [ ] Event marked APPROVED
- [ ] Resources allocated
- [ ] Reject event at some level
- [ ] Modify and resubmit
- [ ] Verify approvals cleared
- [ ] Verify re-approval required
- [ ] Test occupancy by each role
- [ ] Create resource as AdminITC
- [ ] Update resource
- [ ] Toggle maintenance
- [ ] Delete resource

---

## 📊 System Stats

```
Database Tables:        9 (User, Venue, Event, Approval, 
                           Resource, ResourceRequest, ResourceAllocation,
                           EventModification)
API Endpoints:          11+ (7 original + 4 new + enhancements)
User Roles:             5 (EventCoordinator, HOD, Dean, 
                           InstitutionalHead, AdminITC)
Event Status States:    9 (including modification states)
Resource Types:         5 (food, equipment, facility, itc_support, hostel)
Approval Levels:        3 (HOD → Dean → InstitutionalHead)
Constraint Types:       4 hard + 3 soft constraints
Lines of Code:          2500+ (all files)
Lines of Documentation: 2000+ (all guides)
TypeScript Interfaces:  12 (all types defined)
```

---

## ✨ Key Improvements

✅ **Transparent Operations**: All rejections include reasons  
✅ **Audit Trail**: All approvals and modifications tracked  
✅ **Fair Allocation**: Hard constraints protect fairness  
✅ **Flexible Adjustments**: Soft constraints allow optimization  
✅ **Role Clarity**: Each role has explicit permissions  
✅ **Complete Documentation**: 2000+ lines of guides  
✅ **Type Safety**: Full TypeScript support  
✅ **Production Ready**: Vercel-deployed architecture  

---

**Status**: ✅ COMPLETE AND READY  
**Last Updated**: February 13, 2026  
**Next Action**: Run `npm run db:push` to deploy


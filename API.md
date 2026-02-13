# API Documentation

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://your-domain.vercel.app/api`

## Authentication

Currently using demo authentication. For production, implement proper JWT/session authentication.

All requests require:
- `userId` in request body or query
- `role` determination from user record

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message",
  "success": false
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `403` - Forbidden/Unauthorized
- `404` - Not Found
- `405` - Method Not Allowed
- `500` - Server Error

---

## Endpoints

### 1. Create Event

**Endpoint**: `POST /api/createEvent`

**Authentication**: Must be EventCoordinator

**Request Body**:
```json
{
  "title": "Annual Hackathon 2024",
  "department": "Student Affairs",
  "participantCount": 150,
  "venueId": "venue_001",
  "startTime": "2024-02-20T09:00:00Z",
  "endTime": "2024-02-20T17:00:00Z",
  "userId": "user_001"
}
```

**Response (201)**:
```json
{
  "success": true,
  "event": {
    "id": "event_001",
    "title": "Annual Hackathon 2024",
    "department": "Student Affairs",
    "participantCount": 150,
    "venueId": "venue_001",
    "startTime": "2024-02-20T09:00:00Z",
    "endTime": "2024-02-20T17:00:00Z",
    "status": "PENDING_HOD",
    "rejectionReason": null,
    "createdById": "user_001",
    "createdAt": "2024-02-20T08:00:00Z",
    "updatedAt": "2024-02-20T08:00:00Z"
  },
  "message": "Event created successfully. Awaiting HOD approval."
}
```

**Validation Rules**:
- Title, department, participantCount required
- VenueId must exist
- participantCount must be positive
- StartTime must be before endTime
- User must be EventCoordinator

---

### 2. Approve Event

**Endpoint**: `POST /api/approveEvent`

**Authentication**: HOD, Dean, or InstitutionalHead (depending on stage)

**Request Body**:
```json
{
  "eventId": "event_001",
  "userId": "user_002"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Approved. Event moved to PENDING_DEAN",
  "status": "PENDING_DEAN"
}
```

**Final Approval (InstitutionalHead)**:

If allocation is valid:
```json
{
  "success": true,
  "message": "Event approved and allocated successfully"
}
```

If allocation fails:
```json
{
  "success": false,
  "message": "Event rejected due to allocation conflict",
  "reason": "Venue already booked during selected time"
}
```

**Validation Rules**:
- Only correct role for current stage can approve
- Cannot approve already approved/rejected events
- InstitutionalHead approval triggers allocation validation

**Possible Rejection Reasons**:
- "Venue under maintenance"
- "Participant count exceeds venue capacity"
- "Venue already booked during selected time"

---

### 3. Reject Event

**Endpoint**: `POST /api/rejectEvent`

**Authentication**: HOD, Dean, or InstitutionalHead

**Request Body**:
```json
{
  "eventId": "event_001",
  "userId": "user_002",
  "reason": "Date conflicts with department seminar"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Event rejected successfully"
}
```

**Validation Rules**:
- Reason is mandatory
- Cannot reject already approved/rejected events
- Reason is stored for auditing

---

### 4. Get Events

**Endpoint**: `GET /api/getEvents`

**Authentication**: Any authenticated user

**Query Parameters**:
```
?userId=user_001&role=HOD&status=PENDING_HOD
```

**Available Parameters**:
- `userId` (required) - User ID
- `role` (optional) - Override role for filtering
- `status` (optional) - Filter by status

**Response (200)**:
```json
{
  "success": true,
  "count": 3,
  "events": [
    {
      "id": "event_001",
      "title": "Annual Hackathon 2024",
      "department": "Computer Science",
      "participantCount": 150,
      "venueId": "venue_001",
      "startTime": "2024-02-20T09:00:00Z",
      "endTime": "2024-02-20T17:00:00Z",
      "status": "PENDING_DEAN",
      "rejectionReason": null,
      "createdById": "user_001",
      "venue": {
        "id": "venue_001",
        "name": "Main Auditorium",
        "capacity": 500,
        "isUnderMaintenance": false
      },
      "createdAt": "2024-02-20T08:00:00Z",
      "updatedAt": "2024-02-20T09:00:00Z"
    }
  ]
}
```

**Role-Based Visibility**:
- **EventCoordinator**: Own events only
- **HOD**: Department events in approval pipeline
- **Dean**: Cross-department events needing dean approval
- **InstitutionalHead**: Events needing institutional approval
- **AdminITC**: All events (read-only)

---

### 5. Update Event Status

**Endpoint**: `POST /api/updateEventStatus`

**Authentication**: EventCoordinator (own events only)

**Request Body**:
```json
{
  "eventId": "event_001",
  "userId": "user_001",
  "status": "RUNNING"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Event status updated to RUNNING",
  "event": {
    "id": "event_001",
    "status": "RUNNING",
    "updatedAt": "2024-02-20T09:00:00Z"
  }
}
```

**Valid Transitions**:
- `APPROVED` → `RUNNING` (event started)
- `RUNNING` → `COMPLETED` (event finished)

**Validation Rules**:
- Only EventCoordinator can update
- Only own events can be updated
- Event must be APPROVED first
- Cannot update after COMPLETED

---

### 6. Manage Venue

**Endpoint**: `POST /api/manageVenue`

**Authentication**: AdminITC only

#### Add Venue
```json
{
  "action": "add",
  "name": "New Conference Hall",
  "capacity": 250,
  "userId": "user_005"
}
```

**Response (201)**:
```json
{
  "success": true,
  "message": "Venue added successfully",
  "venue": {
    "id": "venue_006",
    "name": "New Conference Hall",
    "capacity": 250,
    "isUnderMaintenance": false,
    "createdAt": "2024-02-20T08:00:00Z"
  }
}
```

#### Update Venue
```json
{
  "action": "update",
  "venueId": "venue_001",
  "name": "Main Auditorium - Updated",
  "capacity": 600,
  "userId": "user_005"
}
```

#### Delete Venue
```json
{
  "action": "delete",
  "venueId": "venue_001",
  "userId": "user_005"
}
```

**Validation Rules**:
- Cannot delete venue with active/approved events
- Returns error if venue has bookings

**Response (400)** if venue has active events:
```json
{
  "error": "Cannot delete venue with active events"
}
```

#### Toggle Maintenance
```json
{
  "action": "toggle_maintenance",
  "venueId": "venue_001",
  "userId": "user_005"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Venue maintenance toggled to true",
  "venue": {
    "id": "venue_001",
    "name": "Main Auditorium",
    "capacity": 500,
    "isUnderMaintenance": true
  }
}
```

---

## Database Seed

**Endpoint**: `POST /api/seed`

**Purpose**: Initialize database with demo data

**Request**:
```json
{}
```

**Response (200)**:
```json
{
  "message": "Database seeded successfully",
  "venues": 5,
  "users": 5
}
```

**Note**: Clears existing data before seeding. Use only for development.

---

## Common Workflows

### Complete Event Workflow

1. **EventCoordinator creates event**
```bash
POST /api/createEvent
{
  "title": "Tech Conference",
  "department": "Engineering",
  "participantCount": 200,
  "venueId": "venue_001",
  "startTime": "2024-03-15T09:00:00Z",
  "endTime": "2024-03-15T17:00:00Z",
  "userId": "ec_user_id"
}
```

2. **HOD approves**
```bash
POST /api/approveEvent
{
  "eventId": "returned_event_id",
  "userId": "hod_user_id"
}
```

3. **Dean approves**
```bash
POST /api/approveEvent
{
  "eventId": "event_id",
  "userId": "dean_user_id"
}
```

4. **InstitutionalHead approves & validates**
```bash
POST /api/approveEvent
{
  "eventId": "event_id",
  "userId": "head_user_id"
}
```

5. **EventCoordinator marks as running**
```bash
POST /api/updateEventStatus
{
  "eventId": "event_id",
  "userId": "ec_user_id",
  "status": "RUNNING"
}
```

6. **EventCoordinator marks as completed**
```bash
POST /api/updateEventStatus
{
  "eventId": "event_id",
  "userId": "ec_user_id",
  "status": "COMPLETED"
}
```

### Rejection Workflow

1. **HOD sees event**
```bash
GET /api/getEvents?userId=hod_id
```

2. **HOD rejects with reason**
```bash
POST /api/rejectEvent
{
  "eventId": "event_id",
  "userId": "hod_id",
  "reason": "Date not approved by department"
}
```

3. **EventCoordinator sees rejection**
```bash
GET /api/getEvents?userId=ec_id
# Event status: REJECTED
# Event rejectionReason: "Date not approved by department"
```

---

## Rate Limiting (Production)

Recommended limits:
- `/api/createEvent`: 10 requests/minute per user
- `/api/approveEvent`: 30 requests/minute per user
- `/api/getEvents`: 60 requests/minute per user
- `/api/manageVenue`: 5 requests/minute per user

---

## Response Times

Expected response times (on Vercel):
- Create Event: ~100-300ms
- Approve Event: ~150-400ms
- Get Events: ~50-200ms
- Manage Venue: ~100-250ms

---

## Pagination (Future)

Recommended for production:
```
GET /api/getEvents?userId=user_id&page=1&limit=20
```

Currently returns all results. Implement pagination for large datasets.

---

## Version History

- **v1.0.0** (2024-02-20) - Initial release
  - Multi-level approval workflow
  - Conflict detection
  - Capacity validation
  - Role-based access

---

## Support

For API issues:
1. Check status codes and error messages
2. Verify request body format
3. Ensure user role allows the action
4. Check Vercel logs for detailed errors
5. Validate data types match schema


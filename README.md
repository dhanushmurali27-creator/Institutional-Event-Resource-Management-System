# Institutional Event Resource Management System (IERM)

A production-ready event management system for institutional use with multi-level approval workflows, strict role-based access, conflict-free venue allocation, and capacity constraint validation.

## Features

✨ **Multi-Level Approval Workflow**
- EventCoordinator → HOD → Dean → InstitutionalHead
- No skipping approval levels
- Explainable rejection with stored reasons

🔐 **Role-Based Access Control**
- EventCoordinator: Create and manage events
- HOD: Approve for department events
- Dean: Cross-department approvals
- InstitutionalHead: Final approval and allocation
- AdminITC: Venue management

📍 **Intelligent Venue Allocation**
- Automatic conflict detection
- Capacity validation
- Maintenance status checking
- Time slot conflict prevention
- Venue release after event completion

🎨 **Modern UI**
- Dark sidebar navigation
- Premium gradient design
- Responsive dashboard
- Real-time status updates
- Glassmorphism effects

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Framer Motion for animations
- Lucide Icons
- React Router for navigation

### Backend
- Vercel Serverless Functions
- Prisma ORM for type-safe database access
- Supabase PostgreSQL database

### Deployment
- Vercel (frontend + API)
- Supabase (PostgreSQL database)

## Project Structure

```
.
├── src/
│   ├── pages/           # React pages (Login, Dashboard)
│   ├── components/      # Reusable UI components
│   ├── layouts/         # Layout components (AppLayout)
│   ├── hooks/           # Custom React hooks (useAuth)
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions and helpers
│   ├── styles/          # Global CSS and Tailwind
│   ├── App.tsx          # Main App component
│   └── main.tsx         # React entry point
├── api/                 # Vercel serverless functions
│   ├── createEvent.ts
│   ├── approveEvent.ts
│   ├── rejectEvent.ts
│   ├── getEvents.ts
│   ├── updateEventStatus.ts
│   ├── manageVenue.ts
│   └── seed.ts
├── services/            # Business logic
│   ├── allocationService.ts
│   └── approvalService.ts
├── prisma/
│   └── schema.prisma    # Database schema
├── lib/
│   └── prisma.ts        # Prisma client instance
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── vercel.json          # Vercel deployment config
├── .env.example         # Environment variables template
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (for database)
- Vercel account (for deployment)

### Installation

1. **Clone and setup**
```bash
cd "Institutional Event Resource Management System"
npm install
```

2. **Configure database**
```bash
# Copy environment template
cp .env.example .env.local

# Update DATABASE_URL with your Supabase connection string
# Format: postgresql://user:password@host:port/database
```

3. **Setup Prisma**
```bash
# Generate Prisma client
npm run generate

# Push schema to database
npm run db:push
```

4. **Seed initial data**
```bash
npm run db:seed
```

### Development

```bash
npm run dev
```

Access the application at `http://localhost:3000`

**Demo Credentials:**
- Role: EventCoordinator / HOD / Dean / InstitutionalHead / AdminITC
- Users are pre-configured in the login page

### Building for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## Approval Workflow

### Event Lifecycle

```
1. EventCoordinator creates event
   ↓
   Status: PENDING_HOD

2. HOD reviews and approves
   ↓
   Status: PENDING_DEAN

3. Dean reviews and approves
   ↓
   Status: PENDING_HEAD

4. InstitutionalHead approves & validates allocation
   ↓
   Status: APPROVED (if allocation valid)
   OR
   Status: REJECTED (if conflict detected)

5. EventCoordinator can now:
   - Mark as RUNNING (event started)
   - Mark as COMPLETED (event finished, venue released)
```

### Rejection Rules

- **Venue under maintenance**: "Venue under maintenance"
- **Participant count exceeds capacity**: "Participant count exceeds venue capacity"
- **Time slot conflict**: "Venue already booked during selected time"

Any rejection automatically:
- Stores rejection reason
- Sets event status to REJECTED
- Allows coordinator to modify and resubmit

## API Endpoints

All endpoints are available at `/api/` prefix when deployed to Vercel.

### Create Event
```
POST /api/createEvent
{
  title: string
  department: string
  participantCount: number
  venueId: string
  startTime: ISO string
  endTime: ISO string
  userId: string
}
```

### Approve Event
```
POST /api/approveEvent
{
  eventId: string
  userId: string
}
```

### Reject Event
```
POST /api/rejectEvent
{
  eventId: string
  userId: string
  reason: string
}
```

### Get Events
```
GET /api/getEvents?userId=<id>&role=<role>&status=<status>
```

### Update Event Status
```
POST /api/updateEventStatus
{
  eventId: string
  userId: string
  status: "RUNNING" | "COMPLETED"
}
```

### Manage Venue
```
POST /api/manageVenue
{
  action: "add" | "update" | "delete" | "toggle_maintenance"
  // Additional fields based on action
}
```

## Database Schema

### User
- id (String, PK)
- name (String)
- role (Enum: EventCoordinator, HOD, Dean, InstitutionalHead, AdminITC)
- department (String)

### Venue
- id (String, PK)
- name (String, unique)
- capacity (Integer)
- isUnderMaintenance (Boolean)

### Event
- id (String, PK)
- title (String)
- department (String)
- participantCount (Integer)
- venueId (String, FK to Venue, nullable)
- startTime (DateTime)
- endTime (DateTime)
- status (Enum: PENDING_HOD, PENDING_DEAN, PENDING_HEAD, APPROVED, REJECTED, RUNNING, COMPLETED)
- rejectionReason (String, nullable)
- createdById (String, FK to User)

### Approval
- id (String, PK)
- eventId (String, FK to Event)
- role (Enum: Role)
- approved (Boolean, nullable)
- reason (String, nullable)

## Deployment to Vercel

1. **Push code to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect to Vercel**
   - Go to vercel.com
   - Click "New Project"
   - Import your GitHub repository
   - Select root directory as project

3. **Configure Environment**
   - Add `DATABASE_URL` from Supabase
   - Set value: `postgresql://user:password@host:port/database`

4. **Deploy**
   - Vercel will automatically:
     - Install dependencies
     - Build with `npm run build`
     - Deploy frontend to CDN
     - Deploy API functions to Edge Network

5. **Database Setup on Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Login and link project
   vercel link

   # Pull environment variables
   vercel env pull

   # Run migrations
   npm run db:push
   ```

## Running Locally with Vercel Functions

To test serverless functions locally:

```bash
# Install Vercel CLI
npm i -g vercel

# Start local development
vercel dev
```

This will:
- Start Vite dev server on port 3000
- Start API functions on port 3001
- Forward `/api/*` requests appropriately

## Security Considerations

- ✅ Role-based access control enforced at API level
- ✅ No hard capacity overrides allowed
- ✅ Approval levels cannot be skipped
- ✅ All decisions are explainable and auditable
- ✅ Rejection reasons are stored
- ✅ Type-safe with TypeScript

### Production Checklist

- [ ] Set proper DATABASE_URL in Vercel dashboard
- [ ] Enable HTTPS (automatic with Vercel)
- [ ] Review and adjust Prisma schema for your needs
- [ ] Setup database backups with Supabase
- [ ] Configure proper error logging
- [ ] Add authentication middleware for API routes
- [ ] Setup rate limiting on API endpoints
- [ ] Configure CORS if needed
- [ ] Enable query validation on all endpoints

## Troubleshooting

### Database Connection Error
```
Error: connect ENOENT /var/run/postgresql/.s.PGSQL.5432
```
Solution: Ensure DATABASE_URL is correct and Supabase is running

### Prisma Client Error
```
PrismaClientInitializationError
```
Solution: Run `npm run generate` to regenerate Prisma client

### Vercel Deployment Fails
- Check build logs in Vercel dashboard
- Ensure all environment variables are set
- Verify tsconfig.json is correct
- Clear cache: `vercel env pull --environment=production`

## Performance Optimization

- Vite provides instant HMR during development
- Prisma queries are optimized with proper indexing
- Tailwind CSS is purged in production builds
- API responses are cached where appropriate
- Database queries include pagination

## Future Enhancements

- [ ] Email notifications for approvals
- [ ] Calendar view for scheduled events
- [ ] Export event reports (PDF, CSV)
- [ ] Recurring events support
- [ ] Event templates
- [ ] Custom approval workflows
- [ ] Advanced venue analytics
- [ ] Mobile app with React Native

## License

MIT License - feel free to use for institutional purposes

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API endpoint documentation
3. Check database schema in `prisma/schema.prisma`
4. Inspect browser console for frontend errors
5. Check Vercel logs for deployment issues

---

**Built with ❤️ for institutional event management**

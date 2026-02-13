# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create .env.local
```bash
cp .env.example .env.local
```

For local development, create a local PostgreSQL database or use:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/ierm
```

### Step 3: Setup Database
```bash
npm run generate
npm run db:push
npm run db:seed
```

### Step 4: Start Development Server
```bash
npm run dev
```

Access at: `http://localhost:3000`

## Login Credentials (Demo)

| Role | Name | Department |
|------|------|-----------|
| EventCoordinator | John Coordinator | Student Affairs |
| HOD | Dr. Rajesh HOD | Computer Science |
| Dean | Dr. Priya Dean | Engineering |
| InstitutionalHead | Prof. Vikram Head | Administration |
| AdminITC | Admin ITC | IT |

## Testing the Workflow

### 1. As EventCoordinator
- Login as "John Coordinator"
- Go to Dashboard
- See "Create Event" option
- Enter event details
- Select a venue
- Submit for approval

### 2. As HOD
- Login as "Dr. Rajesh HOD"
- Go to Dashboard
- See pending approvals
- Click "Approve" or "Reject"
- If approve, event moves to PENDING_DEAN

### 3. As Dean
- Login as "Dr. Priya Dean"
- See event in PENDING_DEAN status
- Approve to move to PENDING_HEAD

### 4. As InstitutionalHead
- Login as "Prof. Vikram Head"
- See event in PENDING_HEAD status
- System validates venue allocation
- Approve → event becomes APPROVED

### 5. As EventCoordinator (Back)
- Event now shows as APPROVED
- Can mark as RUNNING when event starts
- Mark as COMPLETED when done
- Venue is released

### 6. As AdminITC
- Login as "Admin ITC"
- Go to Venue Management
- Add new venues
- Toggle maintenance status
- View venue capacity

## Key Features to Try

### ✅ Approval Workflow
1. Create event → check it's in PENDING_HOD
2. Each role can only approve at their stage
3. Cannot skip levels
4. Rejection shows reason

### ✅ Conflict Detection
1. Create event with overlapping time in same venue
2. HOD/Dean approve it
3. InstitutionalHead approval fails with conflict message
4. Event rejected with explanation

### ✅ Capacity Validation
1. Create event with participants > venue capacity
2. Approval fails with clear message

### ✅ Maintenance Blocking
1. Toggle venue maintenance (as AdminITC)
2. Try to book that venue
3. Approval fails - venue under maintenance

## Build for Production

```bash
npm run build
npm run preview
```

## Deploy to Vercel

### Option 1: Using Vercel CLI
```bash
npm i -g vercel
vercel login
vercel
```

### Option 2: Via GitHub
1. Push code to GitHub
2. Go to vercel.com
3. Import GitHub repo
4. Set DATABASE_URL environment variable
5. Deploy

## File Structure Reference

```
Frontend (Vite React)
└── src/
    ├── pages/        → Login, Dashboard pages
    ├── layouts/      → AppLayout with sidebar
    ├── components/   → Reusable UI parts
    ├── hooks/        → useAuth for session
    └── utils/        → Helper functions

Backend (Vercel Functions)
└── api/
    ├── createEvent.ts
    ├── approveEvent.ts
    ├── rejectEvent.ts
    ├── getEvents.ts
    ├── updateEventStatus.ts
    └── manageVenue.ts

Business Logic
└── services/
    ├── allocationService.ts   → Venue validation
    └── approvalService.ts     → Workflow control

Database
└── prisma/
    └── schema.prisma          → Data models
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server

# Database
npm run generate        # Generate Prisma types
npm run db:push        # Push schema to DB
npm run db:seed        # Seed demo data

# Production
npm run build           # Build for production
npm run preview         # Preview production build
```

## Environment Variables

Create `.env.local`:
```env
# Database connection
DATABASE_URL=postgresql://user:password@host:5432/ierm_db

# API (optional)
API_BASE_URL=http://localhost:3000/api
```

## Troubleshooting

### Port 3000 already in use?
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9    # macOS/Linux
netstat -ano | findstr :3000     # Windows
```

### Database errors?
```bash
# Reset database
npm run db:push -- --force-reset

# Re-seed
npm run db:seed
```

### TypeScript errors?
```bash
# Regenerate types
npm run generate
```

## Next Steps

After setup:
1. ✅ Try the approval workflow end-to-end
2. ✅ Test rejection with reasons
3. ✅ Verify conflict detection
4. ✅ Explore UI components
5. ✅ Deploy to Vercel
6. ✅ Customize for your institution

## Support

Issues? Check:
- `README.md` for full documentation
- Vercel logs: `vercel logs`
- Database: Check Supabase dashboard
- Frontend: Check browser console

---

**Happy event managing! 🎉**

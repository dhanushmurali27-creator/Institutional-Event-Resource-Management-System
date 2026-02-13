# Deployment Guide

## Deploying to Vercel

This guide covers deploying IERM to Vercel with Supabase PostgreSQL database.

---

## Prerequisites

- GitHub account (for code hosting)
- Vercel account (free tier available)
- Supabase account (free tier has generous limits)
- Node.js 18+ (local development)

---

## Step-by-Step Deployment

### Phase 1: Prepare Code Repository

#### 1.1 Initialize Git
```bash
cd "Institutional Event Resource Management System"
git init
git config user.name "Your Name"
git config user.email "your@email.com"
```

#### 1.2 Create .env.local for Local Testing
```bash
cp .env.example .env.local
```

Update `.env.local` with your local database URL (if testing locally):
```
DATABASE_URL=postgresql://localhost/ierm_test
```

#### 1.3 Commit to Git
```bash
git add .
git commit -m "Initial commit: IERM system"
```

### Phase 2: Setup Supabase Database

#### 2.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Enter project name: `institutional-event-management`
4. Choose region closest to you
5. Set database password (save it!)
6. Click "Create new project"
7. Wait for provisioning (2-5 minutes)

#### 2.2 Get Database Connection String
1. In Supabase dashboard, go to "Project Settings"
2. Click "Database"
3. Under "Connection string", copy the PostgreSQL URL
4. Format should be:
   ```
   postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres
   ```
5. Replace `[PASSWORD]` with your chosen password

#### 2.3 Test Connection Locally
```bash
# Update .env.local with Supabase URL
echo "DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_ID.supabase.co:5432/postgres" > .env.local

# Push schema
npm run db:push

# Seed demo data
npm run db:seed

# Verify
npm run dev
```

### Phase 3: Push to GitHub

#### 3.1 Create GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `institutional-event-management`
3. Description: "Event management system with approval workflows"
4. Set to Public (for easy access)
5. Click "Create repository"

#### 3.2 Push Code
```bash
git remote add origin https://github.com/YOUR_USERNAME/institutional-event-management.git
git branch -M main
git push -u origin main
```

### Phase 4: Deploy to Vercel

#### 4.1 Connect to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Click "Import Git Repository"
4. Paste your GitHub repo URL
5. Click "Continue"

#### 4.2 Configure Project
1. **Framework Preset**: Select "Other"
2. **Build Command**: `npm run build`
3. **Output Directory**: `dist`
4. **Install Command**: `npm install`
5. Click "Continue"

#### 4.3 Add Environment Variables

Click "Add Environment Variable":
1. Name: `DATABASE_URL`
2. Value: Your Supabase PostgreSQL URL
3. Click "Add"

Your URL should look like:
```
postgresql://postgres:YOUR_PASSWORD@db.YOUR_ID.supabase.co:5432/postgres
```

#### 4.4 Deploy
Click "Deploy" button and wait for deployment to complete.

**Deployment typically takes 2-5 minutes:**
- ✅ Installing dependencies
- ✅ Building frontend
- ✅ Deploying API functions
- ✅ Creating domain

#### 4.5 Verify Deployment
1. Vercel shows your deployment URL (e.g., `https://your-project.vercel.app`)
2. Click the URL to open your app
3. You should see the login page
4. Try logging in with any demo role

---

## Phase 5: Post-Deployment

### 5.1 Verify Database Connection
```bash
# From your local machine
DATABASE_URL=your_supabase_url npm run db:push
```

### 5.2 Seed Production Database
You can either:

**Option A: Via API** (easiest)
```bash
curl -X POST https://your-project.vercel.app/api/seed
```

**Option B: Via CLI**
```bash
DATABASE_URL=your_supabase_url npm run db:seed
```

### 5.3 Setup Custom Domain (Optional)
1. Go to Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Update DNS records as instructed

### 5.4 Enable Analytics
1. Vercel dashboard → Project → Analytics
2. Enable "Web Analytics"
3. Monitor real-time usage

---

## Environment Setup Summary

### Local Development
```bash
# .env.local
DATABASE_URL=postgresql://localhost/ierm_dev
```

### Vercel Production
```
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[ID].supabase.co:5432/postgres
```

---

## Troubleshooting Deployment

### Build Fails: "Cannot find module"
**Solution:**
```bash
npm install
npm run generate
git add package-lock.json
git commit -m "Update dependencies"
git push
```

### Database Connection Error
**Solution:**
1. Check DATABASE_URL in Vercel dashboard
2. Verify Supabase is running
3. Test locally first:
   ```bash
   psql $DATABASE_URL -c "SELECT 1"
   ```

### API Routes Return 404
**Solution:**
1. Verify `vercel.json` exists
2. Check API files are in `/api` folder
3. Ensure function names match route names
4. Check Vercel build logs

### Prisma Client Error
**Solution:**
```bash
npm run generate
npm run build
git push
```

### White Screen After Deploy
**Check:**
1. Browser console for errors (F12)
2. Vercel logs: `vercel logs`
3. Network tab for failed requests
4. Verify React Router paths

---

## Production Checklist

- [ ] GitHub repo created and code pushed
- [ ] Supabase database provisioned
- [ ] DATABASE_URL added to Vercel
- [ ] Initial deployment successful
- [ ] Can login with demo credentials
- [ ] Events can be created
- [ ] Approval workflow works
- [ ] Analytics enabled
- [ ] Custom domain configured (optional)
- [ ] Database backups configured
- [ ] Error logging setup
- [ ] CORS configured if needed

---

## Monitoring & Maintenance

### Check Deployment Status
```bash
vercel list --prod
```

### View Live Logs
```bash
vercel logs --follow
```

### Rollback to Previous Deployment
1. Go to Vercel dashboard
2. Click "Deployments"
3. Click three dots on previous deployment
4. Click "Promote to Production"

### Database Maintenance
1. Go to Supabase dashboard
2. Monitor database size
3. Check for slow queries in logs
4. Backup important data

### Monitor Performance
1. Vercel Analytics dashboard
2. Real Time Monitoring
3. Response times by endpoint
4. Error rates

---

## Scaling Considerations

### Current Limits (Vercel Free)
- 100 serverless function deployments per month
- 60 seconds function execution limit
- 512 MB memory per function

### If You Need More
1. Upgrade to Pro ($20/month)
2. Gets: Unlimited deployments, 900 second timeout
3. Better for high-traffic events

### Database Scaling
- **Free Supabase**: 500MB database
- **Pro Supabase**: 8GB database ($25/month)

### Caching Strategy
Add to API responses:
```javascript
res.setHeader('Cache-Control', 'public, max-age=60');
```

---

## Security After Deployment

### Essential Security Steps

1. **Add Rate Limiting**
   - Install: `npm install express-rate-limit`
   - Implement in API routes

2. **Add Input Validation**
   - Already implemented with Prisma validation
   - Consider adding Zod schemas

3. **Setup Error Logging**
   - Use Sentry.io for error tracking
   - Monitor Vercel logs

4. **Enable HTTPS** (automatic with Vercel ✅)

5. **Add CORS if Needed**
   ```javascript
   res.setHeader('Access-Control-Allow-Origin', '*');
   ```

6. **Environment Secrets**
   - Never commit `.env.local`
   - Always use Vercel dashboard for secrets
   - Rotate database passwords quarterly

---

## Updating Production

### Deploy Updates
```bash
# Make code changes locally
git add .
git commit -m "Feature: Add new functionality"
git push origin main
```

Vercel automatically:
1. Detects GitHub push
2. Runs build command
3. Deploys new version
4. Keeps database intact

### Update Database Schema
```bash
# Local: Test changes first
npm run db:push -- --skip-generate

# Remote: Ensure DATABASE_URL is set
DATABASE_URL=your_supabase_url npm run db:push
```

---

## Performance Tips

1. **Use Vercel Analytics**
   - Track real user metrics
   - Identify slow endpoints

2. **Optimize Database Queries**
   - Use Prisma query optimization
   - Add database indexes

3. **Enable CDN Caching**
   - Static assets cached globally
   - API responses cached where safe

4. **Monitor Function Duration**
   - API functions should complete <500ms
   - Use Vercel analytics dashboard

---

## Common Deployment Patterns

### Pattern 1: Staging → Production
```bash
# Create staging branch
git checkout -b staging

# Deploy staging version to Vercel
# Set environment to "Preview"

# Test everything
# Then merge to main
git checkout main
git merge staging
git push origin main

# Vercel auto-deploys to production
```

### Pattern 2: Feature Branches
```bash
git checkout -b feature/new-workflow
# Make changes
git push origin feature/new-workflow
# Vercel creates Preview deployment
# Review on preview URL
# Create Pull Request
# Merge to main when ready
```

---

## Cost Estimation

**Monthly Costs:**
- Vercel: Free (or $20 Pro)
- Supabase: Free (or $25 Pro)
- Domain: ~$12/year
- **Total: Free - $45/month**

---

## Support & Debugging

### Useful Commands
```bash
# View deployment history
vercel list

# View live logs
vercel logs --follow

# View specific function logs
vercel logs /api/createEvent

# Set environment variable
vercel env add DATABASE_URL

# Pull env variables
vercel env pull
```

### Debug API Locally
```bash
# Start local Vercel dev
vercel dev

# In another terminal
curl -X GET http://localhost:3001/api/getEvents?userId=user1
```

### Check Database
```bash
# Connect directly
psql $DATABASE_URL

# List tables
\dt

# Query events
SELECT * FROM "Event";
```

---

## Next Steps After Deployment

1. ✅ Share URL with team
2. ✅ Gather feedback
3. ✅ Monitor errors
4. ✅ Plan feature improvements
5. ✅ Setup backup strategy
6. ✅ Configure custom domain

---

**🎉 Your IERM system is now live!**

For questions, refer to:
- `/README.md` - Full documentation
- `/QUICKSTART.md` - Quick setup guide
- `/API.md` - API documentation


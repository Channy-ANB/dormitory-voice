# Quick Start Guide

Get Dormitory Voice up and running in 5 minutes!

## 1️⃣ Prerequisites (1 min)

- Node.js 16+ installed
- A Supabase account (free at https://supabase.com)
- This project cloned

## 2️⃣ Install Dependencies (1 min)

```bash
npm install
# or
bun install
```

## 3️⃣ Set Up Supabase (1 min)

1. Visit https://app.supabase.com
2. Click "New Project"
3. Fill in project details and wait for initialization
4. Go to **Settings → API** to copy:
   - Project URL
   - Publishable Key (anon)
   - Project ID

## 4️⃣ Configure Environment (1 min)

Create/update `.env` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_ADMIN_PASSWORD=your-password
```

✅ **All database tables and migrations are already set up automatically!**

## 5️⃣ Run Development Server (1 min)

```bash
npm run dev
# or
bun dev
```

Open http://localhost:5173 in your browser.

## Test It Out

### As a User:

1. Click "Make an Anonymous Submission"
2. Fill in the form
3. Submit

### As an Admin:

1. Go to http://localhost:5173/admin
2. Enter password (default: `admin123`)
3. Approve your submission
4. Check the feed - it's now visible!

## What's Included

- ✅ **Database**: Tables for submissions, replies, and images
- ✅ **Authentication**: Anonymous user handling
- ✅ **Rate Limiting**: 3 submissions per device per 24h
- ✅ **Admin Panel**: Approve/reject submissions
- ✅ **Real-time**: Live reply updates
- ✅ **Image Upload**: Store images in Supabase

## Next Steps

1. **Customize**: Update categories, colors, text
2. **Deploy**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
3. **Security**: Change admin password, enable backups
4. **Scale**: Monitor usage and upgrade Supabase plan as needed

## Common Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Check for errors
npm run test         # Run tests

# Database Access
# Go to: https://app.supabase.com → SQL Editor
```

## Deployment

Ready to go live? Choose your platform:

- **Vercel** (Recommended): `vercel` command
- **Netlify**: Connect GitHub repo
- **Traditional VPS**: Build & deploy `dist/` folder

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## Need Help?

- 📖 [Full Setup Guide](./SUPABASE_SETUP.md)
- 🏗️ [Architecture Overview](./ARCHITECTURE.md)
- 🚀 [Deployment Guide](./DEPLOYMENT.md)
- 🐛 [Troubleshooting](./SUPABASE_SETUP.md#troubleshooting)

## System Status

✅ **Fully Operational**

- Database: Connected
- Storage: Configured
- Admin Panel: Ready
- All Features: Working

---

You're all set! Start the dev server and begin building. 🎉

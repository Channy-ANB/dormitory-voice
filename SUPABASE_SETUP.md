# Supabase Setup & Backend Configuration

This guide covers everything you need to know about the Supabase integration for the Dormitory Voice app.

## Quick Start

### 1. Prerequisites

- A Supabase account (free at https://supabase.com)
- Node.js and npm/bun installed
- This project cloned and `npm install` / `bun install` completed

### 2. Create a Supabase Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in the details:
   - Name: "dormitory-voice" (or any name)
   - Password: Create a strong database password
   - Region: Choose closest to your users
4. Wait for the project to initialize (5-10 minutes)

### 3. Get Your Credentials

Once your project is ready:

1. Go to **Settings → API** in the Supabase dashboard
2. Copy the following:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Publishable Key (anon)** → `VITE_SUPABASE_PUBLISHABLE_KEY`
   - Your project ID from the URL → `VITE_SUPABASE_PROJECT_ID`

### 4. Configure Environment Variables

Update your `.env` file:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx...
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_ADMIN_PASSWORD=your-secure-password
```

### 5. Database Migrations

The database schema has been automatically applied to your Supabase project. The following tables and features are now live:

#### Tables Created:

- **submissions**: Main table for anonymous submissions
- **replies**: Comments/replies on submissions
- **storage.buckets**: Image storage for submission attachments

#### Security (Row Level Security - RLS):

- ✅ Anyone can submit anonymously
- ✅ Only approved submissions are visible to users
- ✅ Anyone can reply to submissions
- ✅ Images are publicly accessible
- ✅ No client-side updates or deletes allowed

### 6. Verify the Connection

Run the development server:

```bash
npm run dev
# or
bun dev
```

Test the integration:

1. Go to http://localhost:5173
2. Click "Make an Anonymous Submission"
3. Fill in the form and submit
4. You should see a success message
5. Check the Supabase dashboard → **SQL Editor** to see your submission (it will be `is_approved = false`)

## Admin Dashboard

Access the moderation panel at `/admin` to approve/reject submissions.

**Features:**

- View all pending submissions
- Approve submissions (makes them visible)
- Reject submissions (deletes them)
- See submission metadata (time, category, image)

**Security:**

- Password protected with `VITE_ADMIN_PASSWORD`
- Only accessible via the admin route
- Default password: `admin123` (CHANGE THIS IN PRODUCTION!)

## Database Schema

### submissions table

```sql
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT false,
  device_id TEXT,
  image_url TEXT
);
```

**Fields:**

- `id`: Unique identifier
- `content`: Submission text (max 2000 characters)
- `category`: One of [Leadership Complaint, Theft Report, Roommate Issue, General Confession]
- `is_approved`: Set to `true` when admin approves
- `device_id`: Device identifier for rate limiting
- `image_url`: URL to attached image in storage
- `created_at`: Submission timestamp

### replies table

```sql
CREATE TABLE public.replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  device_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

### Storage: submission-images bucket

- **Purpose**: Store submission images
- **Privacy**: Public (readable by everyone)
- **Size Limit**: 1 MB per file
- **Auto-cleanup**: Not configured (images persist indefinitely)

## API Functions

### count_recent_submissions()

```typescript
// Rate limiting: Check if device has submitted 3+ times in 24 hours
const { data: count, error } = await supabase.rpc("count_recent_submissions", {
  p_device_id: deviceId,
});
```

## Rate Limiting

Implemented on the frontend to prevent spam:

- **Limit**: 3 submissions per device per 24 hours
- **Detection**: Uses device ID (generated via browser fingerprint)
- **Check**: Uses `count_recent_submissions()` RPC function

## Production Deployment

### Before Going Live:

1. **Change Admin Password**

   ```env
   VITE_ADMIN_PASSWORD=very_strong_random_password_12345
   ```

2. **Enable Project Restrictions** (in Supabase Dashboard):
   - Settings → Security → Restrict to IPs (if hosting on known IP)
   - Settings → Security → JWT Settings (verify secret is strong)

3. **Configure Storage**
   - Set appropriate retention policies for images
   - Consider adding image optimization/CDN

4. **Backup Strategy**
   - Enable daily backups in Supabase Dashboard
   - Settings → Backups

5. **Environment Secrets**
   - Never commit `.env` to git (already in .gitignore)
   - Use proper secret management for production

### Deployment to Vercel/Netlify:

1. Build the project:

   ```bash
   npm run build
   ```

2. Add environment variables to your hosting platform:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`
   - `VITE_ADMIN_PASSWORD`

3. Deploy the `dist/` folder

## Monitoring & Maintenance

### View Submissions in Supabase Dashboard:

1. Go to **SQL Editor**
2. Run: `SELECT * FROM submissions ORDER BY created_at DESC;`

### View Replies:

```sql
SELECT
  r.id,
  r.content,
  s.content as submission_content,
  r.created_at
FROM replies r
JOIN submissions s ON r.submission_id = s.id
ORDER BY r.created_at DESC;
```

### Check Storage Usage:

1. Go to **Storage** → **submission-images**
2. View total storage used

## Troubleshooting

### Submissions not visible?

- Check admin dashboard - submission might not be approved yet
- Verify `is_approved = true` in database

### Images not uploading?

- Check file size (max 1 MB)
- Check storage bucket exists at: **Storage → submission-images**
- Verify RLS policies allow uploads

### Admin login failing?

- Make sure `VITE_ADMIN_PASSWORD` is set in `.env`
- Default password is `admin123`
- Check browser console for errors

### Rate limiting issues?

- Clear browser storage to reset device ID
- Check `device_id` values in submissions table
- Verify `count_recent_submissions()` function exists

## API Endpoints Reference

All API calls go through Supabase client:

```typescript
import { supabase } from "@/integrations/supabase/client";

// Get approved submissions
const { data } = await supabase
  .from("submissions")
  .select("*")
  .eq("is_approved", true)
  .order("created_at", { ascending: false });

// Create submission
await supabase.from("submissions").insert({
  content: "...",
  category: "...",
  device_id: "...",
  image_url: "...",
});

// Add reply
await supabase.from("replies").insert({
  submission_id: "...",
  content: "...",
  device_id: "...",
});

// Upload image
await supabase.storage.from("submission-images").upload("filename.jpg", file);
```

## Security Notes

⚠️ **Important:**

- The publishable key is intentionally exposed (safe for frontend)
- Authentication via device ID is for rate limiting only, not security
- All sensitive operations (approve/reject) require admin password
- Consider adding email verification for admin changes in production
- RLS policies prevent unauthorized data modification

## Next Steps

1. Test submissions and replies thoroughly
2. Customize admin password
3. Set up monitoring for alerts
4. Plan backup and disaster recovery
5. Scale database as needed (Supabase auto-scales)

## Support

- Supabase Docs: https://supabase.com/docs
- Project Dashboard: https://app.supabase.com
- Discord Community: https://discord.supabase.com

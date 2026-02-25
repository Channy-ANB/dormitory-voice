# Dormitory Voice 🎙️

An anonymous voice for dormitory communities. Share concerns, confessions, and community issues safely and anonymously.

## Features

✨ **Key Features:**

- 🔐 **Fully Anonymous** - No authentication required, no data collection beyond device ID
- 💬 **Submissions & Replies** - Post concerns and discuss with community
- 📸 **Image Support** - Attach images to submissions (max 1 MB)
- 🏷️ **Categories** - Organized by type (complaints, confessions, theft reports, etc.)
- ⏱️ **Rate Limiting** - Prevent spam (3 submissions per device per 24h)
- 🎨 **Modern UI** - Beautiful interface with Tailwind CSS & shadcn/ui
- ⚡ **Real-time Updates** - See new replies instantly with Supabase Realtime
- 📊 **Admin Dashboard** - Review and approve submissions before publishing

## Tech Stack

**Frontend:**

- React 18 with TypeScript
- Vite for fast builds
- Tailwind CSS for styling
- shadcn/ui for components
- React Query for data management
- React Router for navigation

**Backend & Database:**

- Supabase (PostgreSQL) for database
- Supabase Storage for images
- Row Level Security (RLS) for data protection
- Supabase Realtime for live updates
- Edge Functions ready (future)

## Getting Started

### Prerequisites

- Node.js 16+ or Bun
- A Supabase account (free at https://supabase.com)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd dormitory-voice
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   bun install
   ```

3. **Set up Supabase**
   - Go to [Supabase](https://supabase.com) and create a new project
   - Copy your project credentials

4. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your Supabase credentials:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   VITE_SUPABASE_PROJECT_ID=your-project-id
   VITE_ADMIN_PASSWORD=your-secure-password
   ```

   **See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions**

5. **Start the development server**

   ```bash
   npm run dev
   # or
   bun dev
   ```

   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
src/
├── components/          # Reusable React components
│   ├── ui/             # shadcn/ui components
│   ├── SubmissionForm.tsx  # Anonymous submission form
│   ├── SubmissionCard.tsx  # Display individual submissions
│   └── ReplySection.tsx    # Comments section
├── pages/              # Route pages
│   ├── Index.tsx       # Feed of all submissions
│   ├── Submit.tsx      # Submission form page
│   ├── Admin.tsx       # Moderation dashboard
│   └── NotFound.tsx    # 404 page
├── integrations/
│   └── supabase/       # Supabase client & types
├── lib/                # Utilities
│   ├── deviceId.ts     # Device fingerprinting
│   └── utils.ts        # Helper functions
└── hooks/              # Custom React hooks
```

## Usage

### For Users

1. **View Submissions**
   - Go to home page to see all approved submissions
   - Filter by category using tabs
   - Click "Replies" to see community responses

2. **Make a Submission**
   - Click "Make an Anonymous Submission"
   - Select a category
   - Write your message (10-2000 characters)
   - Optionally attach an image
   - Submit (waiting for admin approval)

3. **Reply to Submissions**
   - Click "Replies" on any submission
   - Type your response
   - Your reply appears instantly

### For Admin/Moderators

1. **Access Admin Dashboard**
   - Go to `/admin` route
   - Enter admin password (default: `admin123`)

2. **Moderate Submissions**
   - See all pending submissions
   - ✅ **Approve** - Makes submission visible to users
   - ❌ **Reject** - Deletes the submission

## Database Schema

### submissions

```sql
- id: UUID (Primary Key)
- content: TEXT (Required, max 2000 chars)
- category: TEXT (Required)
- is_approved: BOOLEAN (default: false)
- created_at: TIMESTAMP (auto-set)
- device_id: TEXT (for rate limiting)
- image_url: TEXT (optional)
```

### replies

```sql
- id: UUID (Primary Key)
- submission_id: UUID (Foreign Key)
- content: TEXT (Required, max 500 chars)
- device_id: TEXT (for rate limiting)
- created_at: TIMESTAMP (auto-set)
```

### Storage: submission-images

- Max file size: 1 MB
- Formats: JPEG, PNG, WebP, GIF
- Public access for display

## API Reference

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed API endpoints.

## Rate Limiting

- **Limit**: 3 submissions per device per 24 hours
- **Detection**: Uses device ID (browser fingerprint)
- **Purpose**: Prevent spam while maintaining anonymity

## Security

🔒 **Security Features:**

- Row Level Security (RLS) on all tables
- No client-side updates/deletes allowed
- Admin actions require password
- Images proxied through Supabase
- Device ID not stored for user tracking
- All data encrypted at rest

⚠️ **Important Notes:**

- Default admin password: `admin123`
- Change to strong password before production
- Publishable key is intentionally exposed
- All sensitive operations require admin access

## Development

### Available Scripts

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint
```

### Testing

Run the test suite:

```bash
npm run test
```

Watch mode for development:

```bash
npm run test:watch
```

## Deployment

Ready to launch your app? See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step guides for:

- **Vercel** (Recommended)
- **Netlify**
- **Traditional VPS** (AWS, DigitalOcean, etc.)

### Quick Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

## Troubleshooting

### Common Issues

**Submissions not appearing?**

- Check admin dashboard - submissions need approval to be visible
- Verify `is_approved = true` in database

**Images not uploading?**

- Check file size (max 1 MB)
- Ensure `submission-images` bucket exists in Supabase
- Check RLS policies are correct

**Admin login not working?**

- Verify `VITE_ADMIN_PASSWORD` is set in `.env`
- Clear browser cache
- Default password: `admin123`

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for more troubleshooting.

## License

MIT License - see LICENSE file for details

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## Support

- 📖 **Documentation**: See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) and [DEPLOYMENT.md](./DEPLOYMENT.md)
- 🐛 **Issues**: GitHub Issues
- 💬 **Discussion**: GitHub Discussions
- 🧑‍💼 **Supabase**: https://supabase.com/docs
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

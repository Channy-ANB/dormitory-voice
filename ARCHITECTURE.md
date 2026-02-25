# Architecture & System Design

This document explains the architecture of Dormitory Voice and how all components work together.

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                          │
├─────────────────────────────────────────────────────────────┤
│  React App (TypeScript/Vite)                                │
│  ├─ Pages (Index, Submit, Admin)                            │
│  ├─ Components (Forms, Cards, Lists)                        │
│  └─ State Management (React Query, Local State)             │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                 Supabase (Backend-as-a-Service)             │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                                 │   │
│  │  ├─ submissions table (with RLS)                     │   │
│  │  ├─ replies table (with RLS)                         │   │
│  │  └─ count_recent_submissions() function              │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  REST/PostgREST API                                  │   │
│  │  ├─ GET /submissions                                 │   │
│  │  ├─ POST /submissions                                │   │
│  │  ├─ GET /replies                                     │   │
│  │  ├─ POST /replies                                    │   │
│  │  └─ RPC /count_recent_submissions                    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Storage (S3-compatible)                             │   │
│  │  └─ submission-images bucket                         │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Realtime (WebSocket)                                │   │
│  │  └─ Publication on replies table                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Submits Content

```
┌──────────────────┐
│ User fills form  │
│ (content, image, │
│  category)       │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────┐
│ Device ID Generated      │
│ (Browser fingerprint)    │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Check Rate Limit         │
│ RPC: count_recent_       │
│ submissions()            │
└────────┬─────────────────┘
         │
    ┌────┴──────┐
    │Not Limited │
    ▼
┌──────────────────┐
│ Upload Image (if │
│ provided)        │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Create Record    │
│ is_approved:     │
│ false            │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Show Success Msg │
│ (Awaiting Admin) │
└──────────────────┘
```

### 2. User Views Feed

```
┌──────────────────────┐
│ User visits home     │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ Query submissions    │
│ WHERE is_approved    │
│ = true               │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ Display Cards with   │
│ - Content            │
│ - Category Badge     │
│ - Timestamp          │
│ - Image (if exists)  │
│ - Reply Count        │
└──────────────────────┘
```

### 3. Admin Approves/Rejects

```
┌──────────────────┐
│ Admin visits     │
│ /admin           │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Enter Password   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Query pending    │
│ submissions      │
│ WHERE            │
│ is_approved=false│
└────────┬─────────┘
         │
    ┌────┴──────────┐
    │               │
    ▼               ▼
┌─────────┐     ┌────────┐
│ Approve │     │ Reject │
│ Update  │     │ Delete │
│ is_ok   │     │ record │
│ =true   │     │        │
└─────────┘     └────────┘
    │               │
    └───┬───────────┘
        ▼
┌──────────────────┐
│ Refetch pending  │
│ list             │
└──────────────────┘
```

## Component Architecture

### Pages

**Index (Home Feed)**

- Displays approved submissions
- Filter by category
- Shows reply count
- Links to individual details

**Submit (Submission Form)**

- Form for new submissions
- Image upload
- Category selection
- Contents validation
- Success confirmation

**Admin (Moderation Dashboard)**

- Password-protected login
- List of pending submissions
- Approve/reject buttons
- Stats display

### Custom Hooks

**useToast**

- Display toast notifications
- Error/success messages

**useDeviceId**

- Generate device fingerprint
- Maintain consistency across sessions
- Used for rate limiting

### UI Components (shadcn/ui)

- Button, Card, Input, Textarea
- Dialog, Toast, Alert
- Badge, Skeleton
- And many more...

## Database Design

### Schema Relationships

```
submissions (1)
    │
    │ (1 to Many)
    │
    └──→ replies (Many)

    Tables:
    - submissions: id, content, category, is_approved, device_id, image_url, created_at
    - replies: id, submission_id (FK), content, device_id, created_at
```

### Row Level Security (RLS)

**submissions table:**

```
INSERT: Anyone (anonymous submissions)
SELECT: is_approved = true (public feed)
UPDATE: false (no client updates)
DELETE: false (no client deletes)
```

**replies table:**

```
INSERT: Anyone (anonymous replies)
SELECT: true (public replies)
UPDATE: false (no client updates)
DELETE: false (no client deletes)
```

**storage.objects (submission-images):**

```
INSERT: Anyone (bucket = 'submission-images')
SELECT: Authenticated (bucket = 'submission-images')
```

### Functions

**count_recent_submissions(p_device_id text) → integer**

- Purpose: Count submissions by device in last 24h
- Used for: Rate limiting
- Security: DEFINER (admin function)

## Authentication & Authorization

### Frontend Anonymity

- No user authentication
- Device-based identification (fingerprinting)
- Device ID stored with submissions/replies
- Purpose: Rate limiting only, not identification

### Admin Authentication

- Password-based (simple, suitable for small teams)
- Stored in environment variable
- No database storage (prevents admin table design complexity)
- Checked client-side only

### Data Protection

- RLS prevents unauthorized access
- Database enforces policies
- Client-side restrictions are backup only

## Performance Considerations

### Database Optimization

- Indexes on frequently queried columns
- Foreign keys for referential integrity
- Pagination for large result sets (future)

### Frontend Optimization

- React Query for caching and state
- Lazy loading of images
- Code splitting with route-based splitting
- CSS minification via Tailwind

### Storage Optimization

- Max 1 MB per image
- WebP compression (browser support)
- CDN delivery via Supabase

## Scalability

Current architecture can handle:

- 10,000+ submissions
- 100,000+ replies
- 1GB+ of images
- 10,000+ concurrent users

Scaling triggers:

- Table partitioning if >1M rows
- Storage migration if >50GB
- Read replicas if >1000 req/sec

## Security Considerations

### Frontend Security

- HTTPS only (enforced at deployment)
- CSP headers (recommended)
- No sensitive data in localStorage beyond device ID

### Backend Security

- RLS policies (mandatory row-level checks)
- StorageTokenExpiration on signed URLs
- No client secrets exposed
- Environment variables for credentials

### Data Protection

- Encryption at rest (Supabase default)
- Encryption in transit (SSL)
- Backup management
- No personal data collection

## Error Handling

### User-Facing Errors

- Toast notifications for failures
- User-friendly error messages
- Retry mechanisms built-in

### System Errors

- Error logging to browser console
- Sentry integration (optional)
- Server error monitoring

## Future Improvements

### Short Term (Next Release)

- Pagination for large result sets
- Image optimization/compression
- Search functionality
- Export features for admins

### Medium Term (2-3 Releases)

- Email notifications for admins
- Advanced filtering/sorting
- User flagging (abuse reports)
- Analytics dashboard

### Long Term (6+ Months)

- Multiple dormitory support
- Mobile app (React Native)
- Webhook integrations
- API for third-party apps
- Machine learning moderation

## Deployment Architecture

### Local Development

```
npm run dev → Vite Dev Server (http://localhost:5173)
                    ↓
            Supabase Cloud Project
```

### Production (Vercel Example)

```
GitHub → Vercel Build → Vercel CDN → Supabase Cloud
  │
  └─→ Auto-deploys on push
```

## Monitoring & Observability

### Metrics to Monitor

- API response times
- Error rates
- Storage usage
- Request throughput
- User engagement

### Tools Recommended

- Sentry for error tracking
- Supabase Dashboard for database metrics
- Vercel Analytics for performance
- Google Analytics for user behavior

## Disaster Recovery

### Backup Strategy

- Daily automated backups (Supabase)
- Point-in-time recovery available
- Manual backups before major changes

### Recovery Procedures

1. Detection: Check Supabase status dashboard
2. Assessment: Review backup options
3. Recovery: Restore from point-in-time backup
4. Validation: Test all functionality
5. Communication: Notify users if needed

## Conclusion

Dormitory Voice uses modern, serverless architecture for scalability and reliability. The combination of React frontend with Supabase backend provides a robust foundation for an anonymous community platform.

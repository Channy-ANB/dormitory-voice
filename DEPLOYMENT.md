# Deployment Guide

Learn how to deploy Dormitory Voice to production.

## Deployment Platforms

### Option 1: Vercel (Recommended)

Vercel is optimized for Vite apps and has the easiest setup.

#### Steps:

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/dormitory-voice.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Select "Import Git Repository"
   - Choose your GitHub repo
   - Click "Import"

3. **Set Environment Variables**
   - In Vercel Project Settings → Environment Variables
   - Add:
     ```
     VITE_SUPABASE_URL
     VITE_SUPABASE_PUBLISHABLE_KEY
     VITE_SUPABASE_PROJECT_ID
     VITE_ADMIN_PASSWORD
     ```

4. **Deploy**
   - Vercel auto-deploys on push to main
   - Your app is live in seconds!

### Option 2: Netlify

#### Steps:

1. **Connect Repository**
   - Go to https://netlify.com
   - Click "Add new site" → "Import an existing project"
   - Select your GitHub repo

2. **Build Settings**
   - Build command: `npm run build` (or `bun run build`)
   - Publish directory: `dist`

3. **Environment Variables**
   - Go to Settings → Build & Deploy → Environment
   - Add all Supabase variables:
     ```
     VITE_SUPABASE_URL
     VITE_SUPABASE_PUBLISHABLE_KEY
     VITE_SUPABASE_PROJECT_ID
     VITE_ADMIN_PASSWORD
     ```

4. **Deploy**
   - Click "Deploy"
   - Your app will build and deploy automatically

### Option 3: Traditional VPS (AWS, DigitalOcean, Linode)

For more control, deploy to a VPS.

#### Steps:

1. **Build Locally**

   ```bash
   npm run build
   ```

2. **SSH into Server**

   ```bash
   ssh user@your-server.com
   ```

3. **Copy Built Files**

   ```bash
   scp -r dist/* user@your-server.com:/var/www/dormitory-voice/
   ```

4. **Set Up Web Server (Nginx Example)**

   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;

     location / {
       root /var/www/dormitory-voice;
       try_files $uri /index.html;
     }

     location /api {
       # API requests proxied to backend
       proxy_pass https://your-api-server;
     }
   }
   ```

5. **Enable HTTPS**
   ```bash
   sudo certbot certonly -a nginx -d yourdomain.com
   ```

## Pre-Production Checklist

### Security

- [ ] Change `VITE_ADMIN_PASSWORD` to strong random value
- [ ] Enable Supabase project restrictions (if applicable)
- [ ] Review RLS policies (in Supabase Dashboard → SQL Editor)
- [ ] Set up SSL/TLS certificate
- [ ] Enable CORS restrictions if needed

### Performance

- [ ] Enable Supabase cache (in Settings → Caching)
- [ ] Test site with Lighthouse (https://pagespeed.web.dev)
- [ ] Set up CDN (Vercel/Netlify do this automatically)
- [ ] Test image loading performance

### Data & Backups

- [ ] Enable daily backups in Supabase (Settings → Backups)
- [ ] Verify backup restore works
- [ ] Document recovery procedure

### Monitoring

- [ ] Set up error tracking (Sentry, LogRocket)
- [ ] Monitor Supabase usage (free tier: 500K req/month)
- [ ] Set up performance monitoring

### Content

- [ ] Verify all content displays correctly
- [ ] Test form submissions end-to-end
- [ ] Test image upload functionality
- [ ] Test admin approval workflow

## Post-Deployment

### First Week

- Monitor error logs daily
- Check Supabase database for issues
- Test submissions and approvals
- Verify storage is working

### Ongoing Maintenance

- Review submissions regularly
- Monitor storage quotas
- Keep dependencies updated
- Back up data regularly

## Environment Variables

### Development (.env)

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_ADMIN_PASSWORD=admin123
```

### Production (Hosting Platform)

Same as above, but with production values:

- Production Supabase project (optional separate project)
- Strong admin password (use secure random generator)
- All other values same

## Performance Optimization

### Image Optimization

1. Consider using Supabase CDN or Cloudinary
2. Compress images before upload
3. Use WebP format for better compression

### Database Optimization

1. Monitor query performance in Supabase
2. Add indexes if queries slow down
3. Archive old submissions if needed

### Caching

1. Enable browser caching (handled by build tools)
2. Enable Supabase caching
3. Consider Redis for rate limiting in future

## Scaling

### When to Scale

- Storage usage approaching limit
- Database queries taking >100ms
- More than 10,000 requests/day

### How to Scale

1. **Storage**: Upgrade Supabase plan or move old images to archive
2. **Database**: Supabase auto-scales (no action needed)
3. **Requests**: Upgrade Supabase plan for higher limits
4. **User Base**: Still works with current architecture up to millions

## Monitoring & Alerts

### Supabase Monitoring

1. Dashboard → Settings → Usage
2. Set up email notifications for quota warnings
3. Monitor Storage and API usage

### Application Monitoring (Recommended)

1. Set up Sentry for error tracking
2. Set up Plausible/Umami for analytics
3. Monitor admin actions

## Troubleshooting Deployments

### Blank Page After Deployment

- Check browser console for errors
- Verify all environment variables are set
- Check build output for webpack errors

### Supabase Connection Failed

- Verify `VITE_SUPABASE_URL` is correct
- Check `VITE_SUPABASE_PUBLISHABLE_KEY` is valid
- Ensure Supabase project is not paused

### Images Not Loading

- Check S3/Storage bucket permissions
- Verify image URLs are correct
- Check CORS headers

### Admin Panel Not Working

- Clear browser cache
- Verify `VITE_ADMIN_PASSWORD` is set
- Check browser console for errors

## Rollback Procedure

If something goes wrong:

1. **Vercel/Netlify**: Click "Deployments" → Select previous → Click "Promote"
2. **VPS**: Keep previous `dist/` backup, restore from backup
3. **Database**: Use Supabase backups in Settings → Backups

## Support & Resources

- Vite Deployment: https://vitejs.dev/guide/static-deploy.html
- Vercel Docs: https://vercel.com/docs
- Netlify Docs: https://docs.netlify.com/
- Supabase Deployment: https://supabase.com/docs/guides/hosting/overview

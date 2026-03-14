# 🚀 Deployment Guide

## Overview

This guide covers deploying the Smart Food Waste Management Platform to production environments.

## Architecture

```
Frontend (Vercel) → Backend (Render/Railway) → Database (MongoDB Atlas)
                  ↓
            Google Maps API
            Cloudinary (Images)
```

## Prerequisites

- [ ] GitHub account
- [ ] MongoDB Atlas account
- [ ] Vercel account
- [ ] Render or Railway account
- [ ] Google Maps API key
- [ ] Cloudinary account (optional, for images)

---

## 1. Database Deployment (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new account or login
3. Create a new project: "FoodWasteManagement"
4. Build a database:
   - Choose **Shared** (Free tier)
   - Provider: **AWS**
   - Region: Choose closest to your users
   - Cluster Name: `food-waste-cluster`

### Step 2: Configure Database Access

1. **Database Access** → Add New Database User
   - Authentication Method: Password
   - Username: `foodwaste_admin`
   - Password: Generate strong password (save it!)
   - Database User Privileges: Atlas Admin

2. **Network Access** → Add IP Address
   - For development: `0.0.0.0/0` (Allow from anywhere)
   - For production: Add specific IPs or use cloud provider IPs

### Step 3: Get Connection String

1. Click **Connect** on your cluster
2. Choose **Connect your application**
3. Copy the connection string:
   ```
   mongodb+srv://foodwaste_admin:<password>@food-waste-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password

---

## 2. Backend Deployment (Render)

### Option A: Deploy to Render

1. **Create Account**
   - Go to [Render](https://render.com)
   - Sign up with GitHub

2. **Create New Web Service**
   - Click **New +** → **Web Service**
   - Connect your GitHub repository
   - Select the `backend` folder

3. **Configure Service**
   ```yaml
   Name: food-waste-backend
   Environment: Node
   Build Command: npm install
   Start Command: npm start
   Instance Type: Free
   ```

4. **Environment Variables**
   Click **Environment** and add:
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_very_long_random_secret_key_minimum_32_characters
   JWT_EXPIRE=7d
   CLIENT_URL=https://your-frontend-url.vercel.app
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   ```

5. **Deploy**
   - Click **Create Web Service**
   - Wait for deployment (3-5 minutes)
   - Note your backend URL: `https://food-waste-backend.onrender.com`

### Option B: Deploy to Railway

1. **Create Account**
   - Go to [Railway](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click **New Project**
   - Select **Deploy from GitHub repo**
   - Choose your repository

3. **Configure**
   - Railway will auto-detect Node.js
   - Add environment variables (same as Render above)
   - Railway will provide a URL

---

## 3. Frontend Deployment (Vercel)

### Step 1: Prepare Frontend

1. **Update Environment Variables**
   
   Create `.env.production`:
   ```
   VITE_API_URL=https://food-waste-backend.onrender.com/api
   VITE_SOCKET_URL=https://food-waste-backend.onrender.com
   VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   ```

2. **Test Build Locally**
   ```bash
   cd frontend
   npm run build
   npm run preview
   ```

### Step 2: Deploy to Vercel

1. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

2. **Deploy via CLI**
   ```bash
   cd frontend
   vercel
   ```

3. **Or Deploy via Dashboard**
   - Go to [Vercel](https://vercel.com)
   - Click **Import Project**
   - Connect GitHub repository
   - Select `frontend` folder as root directory
   - Framework Preset: **Vite**
   - Add environment variables
   - Deploy

### Step 3: Configure Domain (Optional)

1. Go to your project settings
2. **Domains** → Add custom domain
3. Follow DNS setup instructions

---

## 4. Google Maps API Setup

### Step 1: Create Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project: "FoodWasteManagement"
3. Enable billing (required for Maps API)

### Step 2: Enable APIs

Enable these APIs:
- Maps JavaScript API
- Geocoding API
- Places API
- Directions API
- Distance Matrix API

### Step 3: Create API Key

1. **Credentials** → Create Credentials → API Key
2. **Restrict Key**:
   - Application restrictions: HTTP referrers
   - Add your domain: `https://your-app.vercel.app/*`
   - API restrictions: Select enabled APIs only

---

## 5. Cloudinary Setup (Optional)

### For Image Uploads

1. Sign up at [Cloudinary](https://cloudinary.com)
2. Get credentials from Dashboard:
   - Cloud Name
   - API Key
   - API Secret
3. Add to backend environment variables

---

## 6. Post-Deployment Configuration

### Update Backend CORS

In `backend/server.js`, update CORS origin:
```javascript
const corsOptions = {
  origin: [
    'https://your-frontend.vercel.app',
    'http://localhost:3000' // for development
  ],
  credentials: true
};
```

### Test API Endpoints

```bash
# Health check
curl https://food-waste-backend.onrender.com/health

# Test API
curl https://food-waste-backend.onrender.com/api
```

### Setup MongoDB Indexes

Run this script once after deployment:
```bash
node backend/scripts/setup-indexes.js
```

---

## 7. Environment Variables Checklist

### Backend (.env)
```bash
✓ NODE_ENV=production
✓ PORT=10000
✓ MONGODB_URI=mongodb+srv://...
✓ JWT_SECRET=long_random_string
✓ JWT_EXPIRE=7d
✓ CLIENT_URL=https://...
✓ GOOGLE_MAPS_API_KEY=...
✓ CLOUDINARY_CLOUD_NAME=...
✓ CLOUDINARY_API_KEY=...
✓ CLOUDINARY_API_SECRET=...
✓ EMAIL_HOST=smtp.gmail.com
✓ EMAIL_PORT=587
✓ EMAIL_USER=...
✓ EMAIL_PASSWORD=...
```

### Frontend (.env.production)
```bash
✓ VITE_API_URL=https://...
✓ VITE_SOCKET_URL=https://...
✓ VITE_GOOGLE_MAPS_API_KEY=...
```

---

## 8. Monitoring & Maintenance

### Setup Monitoring

**Backend (Render/Railway)**
- Built-in logs available in dashboard
- Set up error tracking with [Sentry](https://sentry.io)

**Frontend (Vercel)**
- Analytics available in dashboard
- Real-time error tracking

### Database Backups

**MongoDB Atlas**
- Continuous backups enabled by default
- Configure snapshot schedule in **Backup** tab

### Performance Monitoring

1. **Backend**: Add PM2 for process management
2. **Frontend**: Vercel Analytics shows performance metrics
3. **Database**: Monitor via Atlas dashboard

---

## 9. CI/CD Setup (Optional)

### GitHub Actions for Automated Deployment

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: |
          curl -X POST https://api.render.com/deploy/...

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## 10. Security Checklist

- [ ] Use HTTPS everywhere
- [ ] Restrict API keys to specific domains
- [ ] Enable rate limiting
- [ ] Use strong JWT secrets (min 32 chars)
- [ ] Whitelist IP addresses for MongoDB
- [ ] Enable MongoDB encryption at rest
- [ ] Use environment variables (never commit secrets)
- [ ] Enable 2FA on all accounts
- [ ] Regular security audits (`npm audit`)
- [ ] Keep dependencies updated

---

## 11. Troubleshooting

### Backend not starting
```bash
# Check logs
# Render: Dashboard → Logs
# Railway: Dashboard → Deployments → View Logs

# Common issues:
- Missing environment variables
- MongoDB connection string incorrect
- Port already in use
```

### Frontend not connecting to backend
```bash
# Check:
- CORS configuration in backend
- API URL in frontend .env
- Backend is actually running
- Try accessing API directly
```

### Database connection issues
```bash
# Verify:
- Connection string is correct
- IP whitelist includes 0.0.0.0/0
- Database user has correct permissions
- MongoDB Atlas cluster is running
```

---

## 12. Performance Optimization

### Backend
- Enable compression
- Implement Redis caching
- Use PM2 cluster mode
- CDN for static assets

### Frontend  
- Code splitting
- Lazy loading routes
- Image optimization
- PWA for offline support

### Database
- Proper indexing
- Query optimization
- Connection pooling
- Read replicas for scaling

---

## 13. Costs Estimation

### Free Tier (Development)
- MongoDB Atlas: 512 MB storage (Free)
- Render: 750 hours/month (Free)
- Vercel: Unlimited deployments (Free)
- Google Maps: $200 free credit/month

### Paid Tier (Production)
- MongoDB Atlas: ~$57/month (M10)
- Render: ~$7/month (Starter)
- Vercel: Free for hobby projects
- Google Maps: Pay per use after free credits

**Total**: ~$64/month for production

---

## 14. Scaling Strategy

### Phase 1: Single Server (0-1K users)
- Current setup sufficient

### Phase 2: Horizontal Scaling (1K-10K users)
- Multiple backend instances
- Redis for caching
- CDN for assets

### Phase 3: Microservices (10K+ users)
- Separate services for auth, food, pickup
- Message queue (RabbitMQ)
- Load balancer

---

## Support

For deployment issues:
- Backend: Check Render/Railway logs
- Frontend: Check Vercel logs  
- Database: Check MongoDB Atlas logs
- Create issue on GitHub repository

---

**Deployment Complete! 🎉**

Your Smart Food Waste Management Platform is now live and helping reduce food waste!

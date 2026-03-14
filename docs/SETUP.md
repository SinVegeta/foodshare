# 🚀 Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18+ recommended) - [Download](https://nodejs.org/)
- **MongoDB** (v5+) or MongoDB Atlas account - [Get Started](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download](https://git-scm.com/)
- **Google Maps API Key** - [Get API Key](https://developers.google.com/maps/documentation/javascript/get-api-key)

---

## 📦 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/food-waste-management.git
cd food-waste-management
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

**Edit `.env` file:**

```bash
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/foodwaste
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/foodwaste

# JWT
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long_12345
JWT_EXPIRE=7d

# Client URL
CLIENT_URL=http://localhost:3000

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Cloudinary (Optional - for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

# Email (Optional - for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@foodwaste.com
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

**Edit `.env` file:**

```bash
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

---

## 🗄️ Database Setup

### Option 1: Local MongoDB

1. **Install MongoDB:**
   - **Windows:** Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - **Mac:** `brew install mongodb-community`
   - **Linux:** Follow [official docs](https://docs.mongodb.com/manual/administration/install-on-linux/)

2. **Start MongoDB:**
   ```bash
   # Windows (in new terminal)
   mongod

   # Mac/Linux
   brew services start mongodb-community
   # or
   sudo systemctl start mongod
   ```

3. **Verify connection:**
   ```bash
   mongosh
   # Should connect to mongodb://localhost:27017
   ```

### Option 2: MongoDB Atlas (Cloud)

1. **Create Account:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for free

2. **Create Cluster:**
   - Click "Build a Database"
   - Choose **Shared** (Free tier)
   - Select region closest to you
   - Click "Create Cluster"

3. **Setup Database Access:**
   - Go to **Database Access**
   - Add new user with username/password
   - Give "Atlas Admin" privileges

4. **Setup Network Access:**
   - Go to **Network Access**
   - Add IP Address: `0.0.0.0/0` (for development)

5. **Get Connection String:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password
   - Update `MONGODB_URI` in backend `.env`

### Setup Database Indexes

```bash
cd backend
node scripts/setup-indexes.js
```

### Seed Sample Data (Optional)

```bash
node scripts/seed-data.js
```

This creates:
- Restaurant user: `pizza@example.com` / `Password123!`
- NGO user: `ngo@example.com` / `Password123!`
- Admin user: `admin@example.com` / `Password123!`
- Public user: `public@example.com` / `Password123!`

---

## 🔑 Google Maps API Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project: "FoodWasteManagement"
3. Enable billing (required for Maps)

### 2. Enable Required APIs

Enable these APIs in your project:
- ✅ Maps JavaScript API
- ✅ Geocoding API
- ✅ Places API
- ✅ Directions API
- ✅ Distance Matrix API

**How to enable:**
- Go to "APIs & Services" > "Library"
- Search for each API
- Click "Enable"

### 3. Create API Key

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the API key

### 4. Restrict API Key (Recommended)

1. Click on your API key
2. **Application restrictions:**
   - For development: None
   - For production: HTTP referrers (websites)
     - Add: `http://localhost:3000/*`
     - Add: `https://your-domain.com/*`

3. **API restrictions:**
   - Select "Restrict key"
   - Choose only the APIs you enabled above

4. Save changes

### 5. Update Environment Variables

Add your API key to:
- Backend `.env`: `GOOGLE_MAPS_API_KEY=your_key_here`
- Frontend `.env`: `VITE_GOOGLE_MAPS_API_KEY=your_key_here`

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Server runs on: http://localhost:5000
- API: http://localhost:5000/api
- Health check: http://localhost:5000/health

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend runs on: http://localhost:3000

### Production Mode

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

---

## ✅ Verification

### 1. Test Backend

```bash
# Health check
curl http://localhost:5000/health

# API info
curl http://localhost:5000/api

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!",
    "role": "public"
  }'
```

### 2. Test Frontend

1. Open http://localhost:3000
2. Should see landing page
3. Try registering a new account
4. Login with credentials

### 3. Test Database

```bash
# Connect to MongoDB
mongosh

# Use database
use foodwaste

# Check collections
show collections

# Count users
db.users.countDocuments()
```

---

## 🐛 Troubleshooting

### Backend won't start

**Error:** `Cannot find module`
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

**Error:** `MongoDB connection failed`
- Check if MongoDB is running: `mongosh`
- Verify `MONGODB_URI` in `.env`
- For Atlas: Check network access settings

**Error:** `Port 5000 already in use`
```bash
# Change PORT in backend/.env to 5001
PORT=5001
```

### Frontend won't start

**Error:** `Cannot find module`
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Error:** `ECONNREFUSED` (API calls failing)
- Check if backend is running
- Verify `VITE_API_URL` in frontend `.env`
- Check browser console for CORS errors

### Google Maps not loading

**Error:** `Google Maps JavaScript API error: InvalidKeyMapError`
- Verify API key is correct
- Check if Maps JavaScript API is enabled
- Check API key restrictions

**Error:** `This page can't load Google Maps correctly`
- Billing must be enabled on Google Cloud project
- Check if you've exceeded free quota

### Database issues

**Error:** `MongooseServerSelectionError`
```bash
# For local MongoDB, start the service:
# Mac
brew services start mongodb-community

# Windows - run in Command Prompt as Admin
net start MongoDB

# Linux
sudo systemctl start mongod
```

**Error:** `Authentication failed`
- Check MongoDB username/password
- For Atlas: Verify user has correct permissions

---

## 📚 Project Structure

```
food-waste-management/
├── backend/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts
│   ├── .env             # Environment variables
│   ├── server.js        # Express server
│   └── package.json
│
├── frontend/
│   ├── public/          # Static files
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── redux/       # State management
│   │   ├── App.jsx      # Main app component
│   │   └── index.jsx    # Entry point
│   ├── .env             # Environment variables
│   ├── vite.config.js   # Vite configuration
│   └── package.json
│
├── docs/                # Documentation
└── README.md
```

---

## 🔐 Security Notes

### Development
- ✅ Use dummy data for testing
- ✅ Keep API keys in `.env` files
- ✅ Never commit `.env` files to Git

### Production
- ✅ Use strong JWT secrets (32+ characters)
- ✅ Enable HTTPS
- ✅ Restrict API keys to specific domains
- ✅ Use environment variables for all secrets
- ✅ Enable MongoDB authentication
- ✅ Whitelist specific IPs for database access
- ✅ Keep dependencies updated: `npm audit fix`

---

## 🎯 Next Steps

1. **Test the Application:**
   - Create restaurant account
   - Create NGO account
   - Post a food listing
   - Create pickup request

2. **Customize:**
   - Update branding in frontend
   - Add custom features
   - Configure email templates

3. **Deploy:**
   - Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Setup monitoring
   - Configure domain

4. **Learn More:**
   - Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
   - Check [ARCHITECTURE.md](./ARCHITECTURE.md)
   - Review [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)

---

## 📞 Support

Having issues? Try these:

1. **Check documentation:**
   - [API Documentation](./API_DOCUMENTATION.md)
   - [Deployment Guide](./DEPLOYMENT.md)

2. **Common issues:**
   - Clear browser cache
   - Delete `node_modules` and reinstall
   - Check all environment variables
   - Verify MongoDB is running

3. **Get help:**
   - Open an issue on GitHub
   - Check existing issues for solutions

---

**Setup complete! 🎉 You're ready to start reducing food waste!**

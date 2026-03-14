# 🍲 Smart Food Waste Management Platform

A comprehensive MERN stack platform connecting restaurants with surplus food to NGOs and people in need, reducing food waste and fighting hunger.

## 🎯 Problem Statement

Restaurants waste large amounts of food daily while many people struggle with food insecurity. This platform bridges the gap by enabling restaurants to list surplus food and NGOs to pick it up quickly, with real-time tracking and intelligent matching.

## ✨ Core Features

### Restaurant Side
- ✅ Registration and authentication
- 📋 Dashboard to list surplus food donations
- 🕐 Real-time food expiry tracking
- 📊 Donation history and analytics
- 🏆 Leaderboard ranking
- 📈 Carbon footprint tracking

### NGO Side
- ✅ Registration with verification system
- 🗺️ Browse nearby food donations on map
- 🚗 Route optimization using Google Maps
- 📅 Pickup scheduling system
- ✔️ Pickup confirmation workflow
- 📊 Impact analytics

### Public/Needy People
- 🗺️ Real-time food availability map
- 🔔 Nearby food alerts
- 📍 Location-based food search
- 📱 Request pickup assistance

### Admin Panel
- ✅ NGO verification and approval
- 🛡️ Monitor all donations
- 🚫 Remove fraudulent listings
- 📊 Platform-wide analytics
- 👥 User management

## 🧠 Smart Features

- **AI-Based Expiry Prediction**: Machine learning model predicts food expiry
- **Priority System**: Urgent food flagged automatically
- **Auto-Matching**: AI matches restaurants with nearby NGOs
- **Real-time Notifications**: Socket.io powered instant updates
- **Food Safety Warnings**: Automatic alerts for expiring food
- **Carbon Footprint Tracker**: Calculate environmental impact
- **Demand Prediction**: AI predicts food demand patterns
- **Analytics Dashboard**: Comprehensive insights and reports

## 🛠️ Tech Stack

### Frontend
- **React.js 18** - Modern UI library
- **TailwindCSS** - Utility-first CSS
- **Redux Toolkit** - State management
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **Socket.io Client** - Real-time updates
- **React Google Maps** - Map integration
- **Chart.js** - Data visualization

### Backend
- **Node.js 18+** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Socket.io** - WebSocket server
- **Express Validator** - Input validation
- **Bcrypt** - Password hashing
- **Node-cron** - Scheduled tasks

### APIs & Services
- **Google Maps API** - Mapping and routing
- **Google Geocoding API** - Address conversion
- **Nodemailer** - Email notifications
- **Cloudinary** - Image storage

### DevOps & Deployment
- **MongoDB Atlas** - Cloud database
- **Vercel** - Frontend hosting
- **Render/Railway** - Backend hosting
- **GitHub Actions** - CI/CD
- **PM2** - Process management

## 📁 Project Structure

```
food-waste-platform/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   ├── cloudinary.js
│   │   └── constants.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── NGO.js
│   │   ├── FoodListing.js
│   │   ├── PickupRequest.js
│   │   ├── Donation.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── restaurant.routes.js
│   │   ├── ngo.routes.js
│   │   ├── food.routes.js
│   │   ├── pickup.routes.js
│   │   ├── admin.routes.js
│   │   └── analytics.routes.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── restaurant.controller.js
│   │   ├── ngo.controller.js
│   │   ├── food.controller.js
│   │   ├── pickup.controller.js
│   │   ├── admin.controller.js
│   │   └── analytics.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── error.middleware.js
│   ├── services/
│   │   ├── expiry.service.js
│   │   ├── matching.service.js
│   │   ├── notification.service.js
│   │   ├── analytics.service.js
│   │   └── maps.service.js
│   ├── utils/
│   │   ├── logger.js
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── socket/
│   │   └── socket.js
│   ├── cron/
│   │   └── jobs.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Loader.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── restaurant/
│   │   │   │   ├── RestaurantDashboard.jsx
│   │   │   │   ├── FoodListingForm.jsx
│   │   │   │   ├── DonationHistory.jsx
│   │   │   │   └── RestaurantAnalytics.jsx
│   │   │   ├── ngo/
│   │   │   │   ├── NGODashboard.jsx
│   │   │   │   ├── NearbyFoodMap.jsx
│   │   │   │   ├── PickupScheduler.jsx
│   │   │   │   └── NGOAnalytics.jsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── NGOVerification.jsx
│   │   │   │   ├── PlatformAnalytics.jsx
│   │   │   │   └── UserManagement.jsx
│   │   │   ├── map/
│   │   │   │   ├── GoogleMapComponent.jsx
│   │   │   │   ├── FoodMarker.jsx
│   │   │   │   └── RouteOptimizer.jsx
│   │   │   └── analytics/
│   │   │       ├── CarbonFootprint.jsx
│   │   │       ├── Leaderboard.jsx
│   │   │       └── ImpactDashboard.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── RestaurantHome.jsx
│   │   │   ├── NGOHome.jsx
│   │   │   ├── PublicMap.jsx
│   │   │   └── AdminHome.jsx
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.js
│   │   │   │   ├── foodSlice.js
│   │   │   │   ├── pickupSlice.js
│   │   │   │   └── notificationSlice.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── socket.js
│   │   │   └── maps.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useSocket.js
│   │   │   └── useGeolocation.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   └── DEPLOYMENT.md
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account
- Google Maps API key
- Git

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your API URL and Google Maps key
npm start
```

## 🔐 Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

GOOGLE_MAPS_API_KEY=your_google_maps_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_password

CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

## 📊 Database Schema

### User Model
- Basic info: name, email, password, role
- Profile: phone, address, coordinates
- Status: verified, active

### Restaurant Model
- Business info: name, license, cuisine
- Location: address, coordinates
- Stats: totalDonations, carbonSaved

### NGO Model
- Organization info: name, registration, certificate
- Coverage area: radius, regions
- Verification status

### FoodListing Model
- Food details: name, quantity, category
- Timing: preparedAt, expiresAt, pickupWindow
- Status: available, claimed, expired
- Priority: urgent, normal

### PickupRequest Model
- Parties: restaurant, ngo, foodListing
- Status: pending, accepted, completed
- Tracking: pickupTime, completedAt, route

### Donation Model
- Transaction record: restaurant, ngo, food
- Impact: carbonSaved, peopleServed
- Verification: confirmed, rating

## 🔗 API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user
- POST `/api/auth/logout` - Logout user

### Food Listings
- POST `/api/food` - Create listing
- GET `/api/food` - Get all listings (with filters)
- GET `/api/food/nearby` - Get nearby food
- GET `/api/food/:id` - Get single listing
- PUT `/api/food/:id` - Update listing
- DELETE `/api/food/:id` - Delete listing

### Pickup Requests
- POST `/api/pickup` - Create pickup request
- GET `/api/pickup` - Get all pickups
- GET `/api/pickup/:id` - Get single pickup
- PUT `/api/pickup/:id/accept` - Accept pickup
- PUT `/api/pickup/:id/complete` - Complete pickup
- PUT `/api/pickup/:id/cancel` - Cancel pickup

### Analytics
- GET `/api/analytics/restaurant/:id` - Restaurant stats
- GET `/api/analytics/ngo/:id` - NGO stats
- GET `/api/analytics/platform` - Platform-wide stats
- GET `/api/analytics/leaderboard` - Top donors
- GET `/api/analytics/carbon` - Carbon impact

### Admin
- GET `/api/admin/ngos/pending` - Pending NGO verifications
- PUT `/api/admin/ngos/:id/verify` - Verify NGO
- GET `/api/admin/users` - Get all users
- DELETE `/api/admin/listings/:id` - Remove listing

## 🎨 UI Pages

1. **Landing Page** - Hero section, features, statistics
2. **Authentication** - Login/Register with role selection
3. **Restaurant Dashboard** - Create listings, view history, analytics
4. **NGO Dashboard** - Map view, available food, pickups
5. **Public Map** - Real-time food availability for everyone
6. **Admin Panel** - Verification, monitoring, platform analytics
7. **Analytics Pages** - Charts, leaderboard, impact metrics

## 🔒 Security Features

- ✅ JWT authentication with refresh tokens
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Input validation and sanitization
- ✅ Rate limiting on API endpoints
- ✅ CORS configuration
- ✅ MongoDB injection prevention
- ✅ XSS protection
- ✅ Helmet.js security headers

## 🌍 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

### Backend (Render)
1. Connect GitHub repository
2. Set environment variables
3. Deploy from `backend` folder
4. Use PM2 for process management

### Database (MongoDB Atlas)
1. Create cluster
2. Whitelist IP addresses
3. Create database user
4. Get connection string

## 🎁 Bonus Features

### Phase 2
- 🤖 **AI Demand Prediction** - ML model predicts food demand
- 📱 **Mobile App** - React Native version
- 📷 **QR Code Verification** - Scan to confirm pickup
- ⛓️ **Blockchain Tracking** - Immutable donation records
- 🌡️ **IoT Integration** - Temperature sensors for food safety
- 🗣️ **Multi-language Support** - i18n implementation
- 💳 **Donation Credits** - Reward system for restaurants
- 📧 **Email Campaigns** - Automated donor engagement

### Phase 3
- 🧪 **Food Quality Testing** - AI image recognition
- 🚁 **Drone Delivery** - Integration for remote areas
- 🤝 **Corporate Partnerships** - Bulk donation management
- 📈 **Government Dashboard** - Policy insights and reports
- 🎮 **Gamification** - Points, badges, challenges

## � Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Google Maps API key

### Installation

```bash
# Clone repository
git clone <repository-url>
cd food-waste-management

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials

# Frontend setup
cd ../frontend
npm install
cp .env.example .env
# Edit .env with your API URLs

# Setup database indexes
cd ../backend
node scripts/setup-indexes.js

# Optional: Seed sample data
node scripts/seed-data.js
```

### Run Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Runs on http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm run dev
# Runs on http://localhost:3000
```

### Test Accounts (after seeding)
- **Restaurant:** pizza@example.com / Password123!
- **NGO:** ngo@example.com / Password123!
- **Admin:** admin@example.com / Password123!

For detailed setup instructions, see [SETUP.md](docs/SETUP.md)

## �📈 Performance Optimization

- Redis caching for frequently accessed data
- Image optimization with Cloudinary
- CDN for static assets
- Database indexing
- Lazy loading for React components
- Code splitting
- Gzip compression

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 📝 License

MIT License - feel free to use this project for learning and production.

## 👥 Contributing

Contributions are welcome! Please follow the contribution guidelines in CONTRIBUTING.md

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@foodwaste.platform
- Documentation: docs.foodwaste.platform

## 🙏 Acknowledgments

Built with ❤️ to fight hunger and reduce food waste.

---

**Made with MERN Stack | Google Maps API | Socket.io**

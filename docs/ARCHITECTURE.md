# 🏗️ System Architecture

## Table of Contents
1. [High-Level Architecture](#high-level-architecture)
2. [System Components](#system-components)
3. [Data Flow](#data-flow)
4. [Authentication Flow](#authentication-flow)
5. [Real-time Communication](#real-time-communication)
6. [AI/ML Components](#aiml-components)
7. [Scalability Considerations](#scalability-considerations)

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
├─────────────────────────────────────────────────────────────┤
│  React App (Restaurants) │ React App (NGOs) │ React App (Public)│
│  - TailwindCSS           │ - Google Maps    │ - Map View       │
│  - Redux Store           │ - Socket Client  │ - Real-time      │
└──────────────┬───────────────────────┬──────────────────────┘
               │                       │
               │  HTTPS REST API       │  WebSocket
               │                       │
┌──────────────▼───────────────────────▼──────────────────────┐
│                     API Gateway                              │
│         (Express.js + CORS + Rate Limiting)                  │
└──────────────┬───────────────────────┬──────────────────────┘
               │                       │
    ┌──────────▼──────────┐    ┌──────▼──────────┐
    │   REST API Layer    │    │  Socket.io      │
    │   - Routes          │    │  - Events       │
    │   - Controllers     │    │  - Rooms        │
    │   - Middleware      │    │  - Broadcasting │
    └──────────┬──────────┘    └──────┬──────────┘
               │                       │
    ┌──────────▼───────────────────────▼──────────┐
    │         Business Logic Layer                 │
    │  - Services (Matching, Expiry, Notifications)│
    │  - AI/ML Models (Prediction, Optimization)   │
    │  - Background Jobs (Cron)                    │
    └──────────┬─────────────────────────────────┘
               │
    ┌──────────▼──────────┐
    │   Data Layer        │
    │  - MongoDB (Mongoose)│
    │  - Redis (Cache)    │
    │  - Cloudinary (Media)│
    └─────────────────────┘
               
    ┌─────────────────────┐
    │  External APIs      │
    │  - Google Maps      │
    │  - Geocoding        │
    │  - Email Service    │
    └─────────────────────┘
```

## System Components

### 1. Frontend Layer (React.js)

#### Component Hierarchy
```
App
├── Router
│   ├── PublicRoutes
│   │   ├── Landing
│   │   ├── Login
│   │   ├── Register
│   │   └── PublicMap
│   ├── ProtectedRoutes
│   │   ├── RestaurantRoutes
│   │   │   ├── RestaurantDashboard
│   │   │   ├── FoodListingForm
│   │   │   ├── DonationHistory
│   │   │   └── RestaurantAnalytics
│   │   ├── NGORoutes
│   │   │   ├── NGODashboard
│   │   │   ├── NearbyFoodMap
│   │   │   ├── PickupScheduler
│   │   │   └── NGOAnalytics
│   │   └── AdminRoutes
│   │       ├── AdminDashboard
│   │       ├── NGOVerification
│   │       └── PlatformAnalytics
```

#### State Management (Redux)
```javascript
Store
├── auth (user, token, role, isAuthenticated)
├── food (listings, nearbyFood, filters)
├── pickup (requests, active, history)
├── notifications (unread, all)
├── analytics (stats, leaderboard, carbon)
└── ui (loading, errors, modals)
```

### 2. Backend Layer (Node.js/Express)

#### Layered Architecture

**1. Routes Layer**
- Define API endpoints
- Map to controllers
- Apply middleware

**2. Controller Layer**
- Handle HTTP requests/responses
- Input validation
- Call service layer
- Error handling

**3. Service Layer**
- Business logic
- Data processing
- External API calls
- Complex operations

**4. Model Layer**
- Database schemas
- Data validation
- Mongoose methods
- Virtual fields

#### Middleware Pipeline
```
Request → CORS → Rate Limiter → Body Parser → Auth → Role Check → Validation → Controller → Response
```

### 3. Database Layer (MongoDB)

#### Collections
```
users
├── restaurants (embedded)
├── ngos (embedded)
└── admins (embedded)

foodListings
├── restaurant (ref)
└── location (GeoJSON)

pickupRequests
├── foodListing (ref)
├── restaurant (ref)
└── ngo (ref)

donations
├── restaurant (ref)
├── ngo (ref)
└── foodListing (ref)

notifications
├── user (ref)
└── metadata (embedded)
```

#### Indexes
```javascript
// Location-based queries
foodListings.location: "2dsphere"
restaurants.location: "2dsphere"
ngos.location: "2dsphere"

// Frequently queried fields
foodListings.status: 1
foodListings.expiresAt: 1
pickupRequests.status: 1

// Compound indexes
foodListings: { status: 1, expiresAt: 1 }
```

## Data Flow

### 1. Restaurant Creates Food Listing

```
┌──────────────┐
│ Restaurant   │
│ Dashboard    │
└──────┬───────┘
       │ 1. Fill Form (name, quantity, expiry)
       ▼
┌──────────────┐
│ Frontend     │
│ Validation   │
└──────┬───────┘
       │ 2. POST /api/food
       ▼
┌──────────────┐
│ Express      │
│ Server       │
└──────┬───────┘
       │ 3. Auth Middleware → Validate JWT
       │ 4. Role Check → Must be Restaurant
       │ 5. Input Validation → Express Validator
       ▼
┌──────────────┐
│ Food         │
│ Controller   │
└──────┬───────┘
       │ 6. Call expiryService.calculateExpiry()
       │ 7. Call matchingService.findNearbyNGOs()
       ▼
┌──────────────┐
│ MongoDB      │
│ Save Listing │
└──────┬───────┘
       │ 8. After save hook triggers
       ▼
┌──────────────┐
│ Socket.io    │
│ Broadcast    │
└──────┬───────┘
       │ 9. Emit 'newFoodListing' to NGOs in range
       ▼
┌──────────────┐
│ NGO Clients  │
│ Get Notified │
└──────────────┘
       │ 10. Push notification + UI update
       ▼
┌──────────────┐
│ Notification │
│ Service      │
└──────────────┘
       │ 11. Save notification to DB
       │ 12. Send email to top 3 nearest NGOs
```

### 2. NGO Accepts Pickup Request

```
┌──────────┐
│   NGO    │
│ Dashboard│
└────┬─────┘
     │ 1. Click "Accept Pickup"
     ▼
┌──────────┐
│ Frontend │
└────┬─────┘
     │ 2. POST /api/pickup
     ▼
┌──────────────┐
│   Pickup     │
│  Controller  │
└────┬─────────┘
     │ 3. Check food still available
     │ 4. Check NGO not already assigned
     ▼
┌──────────────┐
│   Transaction│
│   Start      │
└────┬─────────┘
     │ 5. Update foodListing.status = 'claimed'
     │ 6. Create pickupRequest
     │ 7. Send notification to restaurant
     ▼
┌──────────────┐
│  Google Maps │
│   Service    │
└────┬─────────┘
     │ 8. Calculate route
     │ 9. Estimate time
     │ 10. Return directions
     ▼
┌──────────────┐
│  Socket.io   │
└────┬─────────┘
     │ 11. Real-time update to restaurant
     │ 12. Real-time update to NGO
     ▼
┌──────────────┐
│   Response   │
│ with Route   │
└──────────────┘
```

### 3. Complete Donation Flow

```
NGO → PUT /api/pickup/:id/complete
  ↓
Pickup Controller
  ↓
1. Verify pickup exists
2. Verify NGO owns the pickup
3. Update pickup.status = 'completed'
4. Update pickup.completedAt = now
  ↓
Create Donation Record
  ├── restaurant
  ├── ngo
  ├── foodListing
  ├── peopleServed (from form)
  └── carbonSaved (calculated)
  ↓
Update Statistics
  ├── restaurant.totalDonations++
  ├── restaurant.carbonSaved += carbon
  ├── ngo.totalPickups++
  └── ngo.peopleServed += people
  ↓
Analytics Service
  ├── Update leaderboard
  ├── Update platform stats
  └── Calculate impact metrics
  ↓
Notification Service
  ├── Thank restaurant
  ├── Confirm to NGO
  └── Update admin dashboard
```

## Authentication Flow

### Registration
```
1. User submits form (email, password, role, details)
   ↓
2. Backend validates:
   - Email not already registered
   - Password strength
   - Required fields based on role
   ↓
3. Hash password with bcrypt (10 rounds)
   ↓
4. Create user document
   ↓
5. If role = NGO:
   - status = 'pending'
   - requires admin verification
   ↓
6. Generate JWT token
   - payload: { id, email, role }
   - secret: process.env.JWT_SECRET
   - expiry: 7 days
   ↓
7. Return token + user data (password excluded)
```

### Login
```
1. User submits email + password
   ↓
2. Find user by email
   ↓
3. Compare password: bcrypt.compare(input, hashed)
   ↓
4. Check user status:
   - If NGO and not verified → reject
   - If banned → reject
   ↓
5. Generate JWT token
   ↓
6. Update lastLogin timestamp
   ↓
7. Return token + user data
```

### Protected Routes
```
Request → auth middleware
  ↓
1. Extract token from header:
   Authorization: Bearer <token>
  ↓
2. Verify token: jwt.verify(token, secret)
  ↓
3. If invalid/expired → 401 Unauthorized
  ↓
4. Decode payload → user ID
  ↓
5. Fetch user from DB
  ↓
6. Attach user to req.user
  ↓
7. Continue to next middleware/controller
```

### Role-Based Access
```
Route → auth middleware → role middleware
  ↓
Check req.user.role
  ├── If allowed → continue
  └── If not → 403 Forbidden
```

## Real-time Communication

### Socket.io Implementation

#### Server Setup
```javascript
io.on('connection', (socket) => {
  // Join room based on user role
  socket.on('join', ({ userId, role, location }) => {
    if (role === 'ngo') {
      socket.join(`ngo:${userId}`);
      socket.join(`location:${location.lat},${location.lng}`);
    } else if (role === 'restaurant') {
      socket.join(`restaurant:${userId}`);
    }
  });
});
```

#### Events

**newFoodListing**
```javascript
// Emitted when restaurant creates listing
io.to('ngos-nearby').emit('newFoodListing', {
  id: listing._id,
  restaurant: listing.restaurantName,
  food: listing.foodName,
  location: listing.location,
  urgency: listing.priority
});
```

**pickupAccepted**
```javascript
// Emitted when NGO accepts pickup
io.to(`restaurant:${restaurantId}`).emit('pickupAccepted', {
  pickupId: pickup._id,
  ngoName: ngo.name,
  estimatedTime: route.duration
});
```

**pickupCompleted**
```javascript
// Emitted when donation is completed
io.to(`restaurant:${restaurantId}`).emit('pickupCompleted', {
  donationId: donation._id,
  impact: donation.carbonSaved,
  peopleServed: donation.peopleServed
});
```

**expiryWarning**
```javascript
// Emitted by cron job for expiring food
io.to(`restaurant:${restaurantId}`).emit('expiryWarning', {
  listingId: listing._id,
  foodName: listing.foodName,
  expiresIn: minutesRemaining
});
```

## AI/ML Components

### 1. Expiry Prediction Model

```
Input Features:
- Food category (categorical)
- Quantity (numerical)
- Preparation time (datetime)
- Storage conditions (categorical)
- Historical data (numerical)

Algorithm: Random Forest Regressor

Output: Predicted expiry time (hours)

Training Data:
- Historical donations
- Actual expiry times
- Food safety databases
```

### 2. Smart Matching Algorithm

```python
def findBestNGO(foodListing):
    ngos = getNearbyNGOs(foodListing.location, radius=10km)
    
    scored_ngos = []
    for ngo in ngos:
        score = calculate_score(
            distance=getDistance(foodListing, ngo),
            capacity=ngo.currentCapacity,
            history=ngo.completionRate,
            availability=ngo.isAvailable,
            specialization=matchesFoodType(ngo, foodListing)
        )
        scored_ngos.append((ngo, score))
    
    return sorted(scored_ngos, key=lambda x: x[1], reverse=True)
```

### 3. Priority System

```javascript
function calculatePriority(foodListing) {
  const timeToExpiry = foodListing.expiresAt - Date.now();
  const hoursTillExpiry = timeToExpiry / (1000 * 60 * 60);
  
  if (hoursTillExpiry < 2) return 'CRITICAL';
  if (hoursTillExpiry < 4) return 'URGENT';
  if (hoursTillExpiry < 8) return 'HIGH';
  return 'NORMAL';
}
```

### 4. Demand Prediction

```
Time Series Analysis:
- Historical donation patterns
- Day of week trends
- Seasonal variations
- Event-based spikes

Model: LSTM Neural Network

Predictions:
- Expected surplus food by hour/day
- Optimal NGO staffing
- High-demand periods
```

## Scalability Considerations

### 1. Database Optimization

**Horizontal Scaling**
- MongoDB sharding by location
- Separate read replicas
- Indexing strategy for geo-queries

**Caching Strategy**
```
Redis Cache:
- Nearby NGOs (TTL: 5 min)
- Leaderboard (TTL: 1 hour)
- Platform stats (TTL: 15 min)
- User sessions
```

### 2. API Rate Limiting

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});

// Apply different limits per endpoint
app.use('/api/auth', createLimiter(5, 15)); // 5 per 15 min
app.use('/api/food', createLimiter(50, 15)); // 50 per 15 min
```

### 3. Load Balancing

```
Client Requests
       ↓
   Load Balancer (Nginx)
       ↓
   ┌───┴───┬────────┬────────┐
   ↓       ↓        ↓        ↓
Server1  Server2  Server3  Server4
   ↓       ↓        ↓        ↓
   └───┬───┴────────┴────────┘
       ↓
   MongoDB Cluster
```

### 4. Microservices (Future)

```
Split into services:
- Auth Service
- Food Listing Service
- Pickup/Matching Service
- Notification Service
- Analytics Service
- Map/Route Service

Communication: REST + Message Queue (RabbitMQ)
```

### 5. CDN for Static Assets

```
React Build → Vercel CDN → Edge locations worldwide
Images → Cloudinary CDN
API → Backend servers (no CDN for dynamic content)
```

### 6. Background Job Processing

```javascript
// Cron jobs (using node-cron)
cron.schedule('*/5 * * * *', checkExpiringFood);
cron.schedule('0 * * * *', updateLeaderboard);
cron.schedule('0 0 * * *', generateDailyReport);
cron.schedule('0 2 * * *', cleanupExpiredListings);

// Job queue (optional - Bull/Bee-Queue)
queue.process('sendNotification', async (job) => {
  await sendEmail(job.data);
});
```

## Security Architecture

### Defense in Depth

```
1. Network Layer
   - HTTPS only
   - CORS whitelist
   - DDoS protection (Cloudflare)

2. Application Layer
   - Input validation
   - SQL/NoSQL injection prevention
   - XSS protection
   - CSRF tokens

3. Authentication Layer
   - JWT with short expiry
   - Refresh tokens
   - Password hashing (bcrypt)
   - Account lockout after failed attempts

4. Authorization Layer
   - Role-based access control
   - Resource ownership verification
   - NGO verification system

5. Data Layer
   - Encrypted passwords
   - Sensitive data encryption at rest
   - Audit logs
   - Regular backups
```

## Monitoring & Logging

```
Logging Stack:
- Winston (application logs)
- Morgan (HTTP logs)
- Error tracking (Sentry)

Metrics:
- API response times
- Database query performance
- Error rates
- Active users
- Donations per hour

Alerts:
- Server downtime
- High error rates
- Failed donations
- Database connection issues
```

---

This architecture is designed to be:
- **Scalable**: Can handle growth from 100 to 100,000+ users
- **Reliable**: Redundancy and failover mechanisms
- **Maintainable**: Clear separation of concerns
- **Secure**: Multiple layers of protection
- **Performant**: Caching and optimization strategies

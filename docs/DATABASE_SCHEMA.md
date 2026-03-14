# 📊 Database Schema Design

## Overview

This document describes the MongoDB database schema for the Smart Food Waste Management Platform. We use Mongoose ODM for data modeling with validation, relationships, and business logic.

## Collections

1. [Users](#users-collection)
2. [Restaurants](#restaurants-collection)
3. [NGOs](#ngos-collection)
4. [Food Listings](#food-listings-collection)
5. [Pickup Requests](#pickup-requests-collection)
6. [Donations](#donations-collection)
7. [Notifications](#notifications-collection)

---

## Users Collection

Base model for all users (Restaurant owners, NGO managers, Admins, Public users)

```javascript
{
  _id: ObjectId,
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    // Hashed with bcrypt, never returned in queries
  },
  role: {
    type: String,
    enum: ['restaurant', 'ngo', 'admin', 'public'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    // Validated with regex
  },
  avatar: {
    type: String, // Cloudinary URL
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `email: 1` (unique)
- `role: 1`
- `isActive: 1`

**Virtuals:**
- `fullName`: Combined first and last name
- `profileComplete`: Boolean indicating if profile is 100% complete

---

## Restaurants Collection

Extended information for restaurant users

```javascript
{
  _id: ObjectId,
  userId: {
    type: ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  businessLicense: {
    type: String,
    required: true,
    unique: true
  },
  cuisineType: [{
    type: String,
    enum: ['Indian', 'Chinese', 'Italian', 'Mexican', 'American', 'Continental', 'Other']
  }],
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    }
  },
  contactPerson: {
    name: String,
    phone: String,
    designation: String
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  certifications: [{
    name: String,
    url: String, // Cloudinary URL
    verifiedAt: Date
  }],
  stats: {
    totalDonations: { type: Number, default: 0 },
    totalFoodDonated: { type: Number, default: 0 }, // in kg
    carbonSaved: { type: Number, default: 0 }, // in kg CO2
    peopleServed: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 }
  },
  donationPreferences: {
    autoAcceptNGO: { type: Boolean, default: false },
    maxDistance: { type: Number, default: 10 }, // in km
    preferredNGOs: [{ type: ObjectId, ref: 'NGO' }]
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `userId: 1` (unique)
- `location: 2dsphere` (geospatial)
- `businessLicense: 1` (unique)
- `stats.totalDonations: -1` (for leaderboard)

**Virtuals:**
- `averageRating`: Calculated from donations
- `rank`: Position in leaderboard

---

## NGOs Collection

Extended information for NGO users

```javascript
{
  _id: ObjectId,
  userId: {
    type: ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  organizationName: {
    type: String,
    required: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true
  },
  registrationType: {
    type: String,
    enum: ['Trust', 'Society', '12A', '80G', 'Section 8 Company', 'Other'],
    required: true
  },
  establishedYear: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear()
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    }
  },
  coverageArea: {
    radius: { type: Number, default: 15 }, // in km
    regions: [String] // Array of covered areas
  },
  documents: {
    registrationCertificate: {
      url: String,
      verifiedAt: Date,
      verifiedBy: { type: ObjectId, ref: 'User' }
    },
    taxExemptionCertificate: {
      url: String,
      verifiedAt: Date
    },
    addressProof: {
      url: String,
      verifiedAt: Date
    }
  },
  contactPerson: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    designation: String
  },
  capacity: {
    vehicles: { type: Number, default: 1 },
    volunteers: { type: Number, default: 5 },
    storageCapacity: { type: Number, default: 100 } // in kg
  },
  availability: {
    monday: { available: Boolean, slots: [String] },
    tuesday: { available: Boolean, slots: [String] },
    wednesday: { available: Boolean, slots: [String] },
    thursday: { available: Boolean, slots: [String] },
    friday: { available: Boolean, slots: [String] },
    saturday: { available: Boolean, slots: [String] },
    sunday: { available: Boolean, slots: [String] }
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedAt: Date,
  verifiedBy: { type: ObjectId, ref: 'User' },
  rejectionReason: String,
  stats: {
    totalPickups: { type: Number, default: 0 },
    totalFoodCollected: { type: Number, default: 0 }, // in kg
    peopleServed: { type: Number, default: 0 },
    completionRate: { type: Number, default: 100 }, // percentage
    averageResponseTime: { type: Number, default: 0 }, // in minutes
    rating: { type: Number, default: 0, min: 0, max: 5 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  currentlyAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `userId: 1` (unique)
- `location: 2dsphere` (geospatial)
- `registrationNumber: 1` (unique)
- `verificationStatus: 1`
- `{ verificationStatus: 1, location: '2dsphere' }` (compound for nearby verified NGOs)

**Virtuals:**
- `isVerified`: Boolean (verificationStatus === 'verified')
- `currentLoad`: Current active pickups

---

## Food Listings Collection

Food items listed by restaurants

```javascript
{
  _id: ObjectId,
  restaurant: {
    type: ObjectId,
    ref: 'Restaurant',
    required: true
  },
  restaurantName: String, // Denormalized for performance
  foodName: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Cooked Meals', 'Bakery', 'Dairy', 'Fruits & Vegetables', 'Packaged Food', 'Other'],
    required: true
  },
  quantity: {
    value: { type: Number, required: true, min: 1 },
    unit: { type: String, enum: ['kg', 'liters', 'pieces', 'plates'], required: true }
  },
  description: {
    type: String,
    maxlength: 500
  },
  images: [{
    url: String,
    publicId: String // Cloudinary public ID
  }],
  preparedAt: {
    type: Date,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  pickupWindow: {
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    }
  },
  address: String,
  status: {
    type: String,
    enum: ['available', 'claimed', 'completed', 'expired', 'cancelled'],
    default: 'available',
    index: true
  },
  priority: {
    type: String,
    enum: ['critical', 'urgent', 'high', 'normal'],
    default: 'normal',
    index: true
  },
  storageInstructions: {
    temperature: { type: String, enum: ['refrigerated', 'frozen', 'room_temp'] },
    specialInstructions: String
  },
  dietaryInfo: {
    isVegetarian: Boolean,
    isVegan: Boolean,
    isHalal: Boolean,
    isKosher: Boolean,
    allergens: [String],
    spiceLevel: { type: String, enum: ['mild', 'medium', 'spicy', 'very_spicy'] }
  },
  estimatedServings: Number,
  claimedBy: {
    type: ObjectId,
    ref: 'NGO',
    default: null
  },
  claimedAt: Date,
  matchedNGOs: [{
    ngo: { type: ObjectId, ref: 'NGO' },
    distance: Number, // in km
    score: Number, // matching score
    notifiedAt: Date
  }],
  views: { type: Number, default: 0 },
  autoExpiry: {
    enabled: { type: Boolean, default: true },
    predictedExpiry: Date,
    confidence: Number // 0-1
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `restaurant: 1`
- `location: 2dsphere` (geospatial)
- `status: 1`
- `expiresAt: 1`
- `{ status: 1, expiresAt: 1 }` (compound for active listings)
- `{ status: 1, location: '2dsphere' }` (compound for nearby available food)
- `priority: 1`

**Virtuals:**
- `timeRemaining`: Milliseconds until expiry
- `isExpiringSoon`: Boolean (< 2 hours)
- `canBeClaimed`: Boolean (available && not expired)

**Methods:**
- `calculatePriority()`: Auto-set priority based on expiry time
- `notifyNearbyNGOs()`: Send notifications to matched NGOs

---

## Pickup Requests Collection

Tracks NGO pickup requests and completion

```javascript
{
  _id: ObjectId,
  foodListing: {
    type: ObjectId,
    ref: 'FoodListing',
    required: true
  },
  restaurant: {
    type: ObjectId,
    ref: 'Restaurant',
    required: true
  },
  ngo: {
    type: ObjectId,
    ref: 'NGO',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'failed'],
    default: 'pending',
    index: true
  },
  requestedAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: Date,
  scheduledPickupTime: Date,
  actualPickupTime: Date,
  completedAt: Date,
  route: {
    distance: Number, // in km
    duration: Number, // in minutes
    polyline: String, // Encoded polyline from Google Maps
    steps: [String]
  },
  pickupDetails: {
    volunteerName: String,
    volunteerPhone: String,
    vehicleNumber: String,
    photoProof: String, // Cloudinary URL
    signature: String // Base64 or URL
  },
  verification: {
    qrCode: String, // Generated QR for verification
    verified: { type: Boolean, default: false },
    verifiedAt: Date,
    verificationMethod: { type: String, enum: ['qr', 'manual', 'photo'] }
  },
  feedback: {
    restaurantRating: { type: Number, min: 1, max: 5 },
    restaurantComment: String,
    ngoRating: { type: Number, min: 1, max: 5 },
    ngoComment: String,
    foodQuality: { type: String, enum: ['excellent', 'good', 'acceptable', 'poor'] }
  },
  actualQuantity: {
    value: Number,
    unit: String
  },
  issues: [{
    reportedBy: { type: String, enum: ['restaurant', 'ngo'] },
    issue: String,
    resolvedAt: Date
  }],
  cancellationReason: String,
  cancelledBy: { type: String, enum: ['restaurant', 'ngo', 'admin'] },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `foodListing: 1`
- `restaurant: 1`
- `ngo: 1`
- `status: 1`
- `{ ngo: 1, status: 1 }` (compound for NGO's active pickups)
- `{ restaurant: 1, status: 1 }` (compound for restaurant's pickups)
- `requestedAt: -1`

**Virtuals:**
- `responseTime`: Time between requested and accepted
- `isOverdue`: Boolean (scheduled time passed)

---

## Donations Collection

Completed donation records for analytics

```javascript
{
  _id: ObjectId,
  restaurant: {
    type: ObjectId,
    ref: 'Restaurant',
    required: true
  },
  ngo: {
    type: ObjectId,
    ref: 'NGO',
    required: true
  },
  foodListing: {
    type: ObjectId,
    ref: 'FoodListing',
    required: true
  },
  pickupRequest: {
    type: ObjectId,
    ref: 'PickupRequest',
    required: true
  },
  foodDetails: {
    name: String,
    category: String,
    quantity: {
      value: Number,
      unit: String
    }
  },
  impact: {
    carbonSaved: { type: Number, default: 0 }, // kg CO2
    waterSaved: { type: Number, default: 0 }, // liters
    peopleServed: { type: Number, default: 0 },
    mealsProvided: { type: Number, default: 0 }
  },
  timing: {
    listedAt: Date,
    claimedAt: Date,
    completedAt: Date,
    totalDuration: Number // minutes
  },
  ratings: {
    restaurantRating: Number,
    ngoRating: Number,
    overallRating: Number
  },
  verified: {
    type: Boolean,
    default: false
  },
  certificates: [{
    type: String, // URLs to generated certificates
    generatedAt: Date
  }],
  donatedAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `restaurant: 1`
- `ngo: 1`
- `donatedAt: -1`
- `{ restaurant: 1, donatedAt: -1 }` (for restaurant history)
- `{ ngo: 1, donatedAt: -1 }` (for NGO history)

**Statics:**
- `getTotalImpact()`: Calculate platform-wide impact
- `getLeaderboard()`: Top restaurants by donations

---

## Notifications Collection

Real-time and persistent notifications

```javascript
{
  _id: ObjectId,
  user: {
    type: ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: [
      'new_food_listing',
      'pickup_accepted',
      'pickup_completed',
      'pickup_cancelled',
      'expiry_warning',
      'ngo_verified',
      'ngo_rejected',
      'rating_received',
      'achievement_unlocked',
      'system_message'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: Schema.Types.Mixed,
    // Additional data based on notification type
    // e.g., { foodListingId, restaurantId, distance }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  readAt: Date,
  actionUrl: String, // Frontend route to navigate
  actionLabel: String, // CTA text
  expiresAt: Date, // For time-sensitive notifications
  channels: {
    inApp: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: false }
  },
  sentAt: {
    email: Date,
    sms: Date,
    push: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `user: 1`
- `{ user: 1, isRead: 1 }` (compound for unread notifications)
- `{ user: 1, createdAt: -1 }` (for notification feed)
- `expiresAt: 1` (with TTL index for auto-deletion)

**TTL Index:**
```javascript
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

---

## Relationships Diagram

```
User ──┬── Restaurant ──┬── FoodListing ──┬── PickupRequest ──┬── Donation
       │                │                  │                   │
       │                └──────────────────┴───────────────────┤
       │                                                        │
       └── NGO ───────────────────────────────────────────────┤
       │                                                        │
       └── Notification                                        │
                                                                │
       Admin (User role) ──────────────────────────────────────┘
```

## Data Aggregation Examples

### Leaderboard Query
```javascript
Restaurant.aggregate([
  { $match: { isActive: true } },
  { $sort: { 'stats.totalDonations': -1 } },
  { $limit: 10 },
  {
    $project: {
      businessName: 1,
      totalDonations: '$stats.totalDonations',
      carbonSaved: '$stats.carbonSaved',
      peopleServed: '$stats.peopleServed'
    }
  }
]);
```

### Nearby Food Query
```javascript
FoodListing.aggregate([
  {
    $geoNear: {
      near: { type: 'Point', coordinates: [lng, lat] },
      distanceField: 'distance',
      maxDistance: 10000, // 10 km
      spherical: true,
      query: { status: 'available', expiresAt: { $gt: new Date() } }
    }
  },
  { $sort: { priority: -1, expiresAt: 1 } },
  { $limit: 20 }
]);
```

### Platform Statistics
```javascript
Donation.aggregate([
  {
    $group: {
      _id: null,
      totalDonations: { $sum: 1 },
      totalCarbonSaved: { $sum: '$impact.carbonSaved' },
      totalPeopleServed: { $sum: '$impact.peopleServed' },
      totalMeals: { $sum: '$impact.mealsProvided' }
    }
  }
]);
```

## Data Validation Rules

### Custom Validators

```javascript
// Phone number validator
const phoneValidator = {
  validator: function(v) {
    return /^[6-9]\d{9}$/.test(v);
  },
  message: 'Please provide a valid 10-digit phone number'
};

// Email validator (additional to built-in)
const emailValidator = {
  validator: function(v) {
    return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
  },
  message: 'Please provide a valid email address'
};

// Future date validator
const futureDateValidator = {
  validator: function(v) {
    return v > new Date();
  },
  message: 'Date must be in the future'
};

// Coordinates validator
const coordinatesValidator = {
  validator: function(v) {
    return v.length === 2 && 
           v[0] >= -180 && v[0] <= 180 && // longitude
           v[1] >= -90 && v[1] <= 90;     // latitude
  },
  message: 'Invalid coordinates'
};
```

## Document Size Considerations

- **Maximum BSON document size**: 16 MB
- **Recommended**: Keep documents under 1 MB
- **Large arrays**: Store images/files in Cloudinary, keep only URLs
- **Pagination**: Always paginate large result sets

## Backup Strategy

```
Daily automated backups:
- Full backup: Every 24 hours
- Incremental: Every 6 hours
- Retention: 30 days
- Location: MongoDB Atlas automated + AWS S3
```

---

This schema is optimized for:
- ✅ Fast geospatial queries
- ✅ Efficient aggregations
- ✅ Real-time updates
- ✅ Horizontal scaling
- ✅ Data integrity

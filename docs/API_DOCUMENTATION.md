# 📚 API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-backend-url.onrender.com/api
```

## Authentication

All protected routes require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "restaurant", // or "ngo", "public", "admin"
  "phone": "+1234567890", // optional
  
  // If role is "restaurant"
  "restaurantData": {
    "restaurantName": "John's Restaurant",
    "businessType": "restaurant",
    "address": "123 Main St, City",
    "location": {
      "type": "Point",
      "coordinates": [-73.856077, 40.848447] // [longitude, latitude]
    },
    "phone": "+1234567890",
    "operatingHours": {
      "monday": "09:00-22:00",
      "tuesday": "09:00-22:00"
    }
  },
  
  // If role is "ngo"
  "ngoData": {
    "organizationName": "Food for All NGO",
    "registrationNumber": "NGO123456",
    "address": "456 Elm St, City",
    "location": {
      "type": "Point",
      "coordinates": [-73.856077, 40.848447]
    },
    "phone": "+1234567890",
    "coverageArea": 10, // in km
    "capacity": 100 // meals per day
  }
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "restaurant"
  }
}
```

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "restaurant"
  }
}
```

### Get Current User
```http
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "restaurant",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

### Logout
```http
POST /api/auth/logout
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Update User Details
```http
PUT /api/auth/updatedetails
```

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "+1987654321"
}
```

### Update Password
```http
PUT /api/auth/updatepassword
```

**Request Body:**
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

### Forgot Password
```http
POST /api/auth/forgotpassword
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

---

## 🍔 Food Listing Endpoints

### Create Food Listing
```http
POST /api/food
```

**Auth:** Restaurant only

**Request Body:**
```json
{
  "foodName": "Fresh Pizzas",
  "description": "20 large pizzas from buffet",
  "quantity": 20,
  "unit": "pieces",
  "category": "prepared_food",
  "expiryDate": "2024-01-15T22:00:00.000Z",
  "preparationDate": "2024-01-15T18:00:00.000Z",
  "dietaryInfo": ["vegetarian"],
  "allergens": ["gluten", "dairy"],
  "images": ["image_url_1", "image_url_2"],
  "pickupInstructions": "Use back entrance",
  "availableFrom": "2024-01-15T20:00:00.000Z",
  "availableUntil": "2024-01-15T22:00:00.000Z"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "_id": "listing_id",
    "foodName": "Fresh Pizzas",
    "restaurant": "restaurant_id",
    "status": "available",
    "priority": "medium",
    ...
  }
}
```

### Get All Food Listings
```http
GET /api/food?status=available&category=prepared_food&page=1&limit=10
```

**Query Parameters:**
- `status` - available, claimed, picked_up, completed, cancelled, expired
- `category` - prepared_food, packaged_food, raw_ingredients, cooked_food, baked_goods, other
- `priority` - critical, high, medium, low
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 25,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  },
  "data": [
    {
      "_id": "listing_id",
      "foodName": "Fresh Pizzas",
      "restaurant": {
        "_id": "restaurant_id",
        "restaurantName": "John's Restaurant",
        "location": {...}
      },
      "status": "available",
      "priority": "medium",
      ...
    }
  ]
}
```

### Get Single Food Listing
```http
GET /api/food/:id
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "listing_id",
    "foodName": "Fresh Pizzas",
    "description": "20 large pizzas from buffet",
    ...
  }
}
```

### Get Nearby Food (NGO/Public)
```http
POST /api/food/nearby
```

**Request Body:**
```json
{
  "latitude": 40.848447,
  "longitude": -73.856077,
  "maxDistance": 10, // in km, default: 10
  "category": "prepared_food", // optional
  "priority": "high" // optional
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "listing_id",
      "foodName": "Fresh Pizzas",
      "distance": 2.5, // in km
      "restaurant": {...},
      ...
    }
  ]
}
```

### Update Food Listing
```http
PUT /api/food/:id
```

**Auth:** Restaurant (owner only)

**Request Body:** Same as create (partial updates allowed)

### Delete Food Listing
```http
DELETE /api/food/:id
```

**Auth:** Restaurant (owner only)

---

## 📦 Pickup Request Endpoints

### Create Pickup Request
```http
POST /api/pickup
```

**Auth:** NGO only

**Request Body:**
```json
{
  "foodListing": "listing_id",
  "estimatedPickupTime": "2024-01-15T21:00:00.000Z",
  "vehicleInfo": "White Van - ABC123",
  "notes": "Will arrive through back entrance"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "_id": "pickup_id",
    "foodListing": "listing_id",
    "ngo": "ngo_id",
    "status": "pending",
    "verificationCode": "ABCD1234",
    ...
  }
}
```

### Get All Pickup Requests
```http
GET /api/pickup?status=pending&page=1
```

**Query Parameters:**
- `status` - pending, accepted, in_progress, completed, cancelled, rejected
- `page` - Page number
- `limit` - Items per page

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "pickup_id",
      "foodListing": {...},
      "ngo": {...},
      "status": "pending",
      ...
    }
  ]
}
```

### Get Active Pickups (NGO)
```http
GET /api/pickup/ngo/active
```

**Auth:** NGO only

**Response:** Returns pickups with status: accepted or in_progress

### Get Single Pickup Request
```http
GET /api/pickup/:id
```

### Update Pickup Request
```http
PUT /api/pickup/:id
```

**Request Body:**
```json
{
  "status": "accepted",
  "estimatedPickupTime": "2024-01-15T21:30:00.000Z"
}
```

### Start Pickup
```http
PUT /api/pickup/:id/start
```

**Auth:** NGO only

**Response:** Updates status to "in_progress"

### Complete Pickup
```http
PUT /api/pickup/:id/complete
```

**Auth:** NGO only

**Request Body:**
```json
{
  "actualQuantityReceived": 18,
  "condition": "good",
  "verificationCode": "ABCD1234",
  "photos": ["photo_url_1"],
  "feedback": {
    "rating": 5,
    "comment": "Great quality food!"
  }
}
```

**Response:** Creates donation record, updates stats, sends notifications

### Cancel Pickup
```http
DELETE /api/pickup/:id/cancel
```

**Request Body:**
```json
{
  "reason": "Vehicle breakdown"
}
```

---

## 🎯 Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (not logged in) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 429 | Too Many Requests (rate limited) |
| 500 | Server Error |

---

## 🔒 Error Response Format

```json
{
  "success": false,
  "error": "Error message here",
  "errors": [ // for validation errors
    {
      "field": "email",
      "message": "Email is invalid"
    }
  ]
}
```

---

## 📊 Rate Limits

| Endpoint Type | Limit |
|--------------|-------|
| General API | 100 requests / 15 minutes |
| Auth (login/register) | 5 requests / 15 minutes |
| Create Listing | 20 requests / hour |
| Pickup Requests | 30 requests / hour |

---

## 🧪 Testing Examples

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!",
    "role": "restaurant"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'

# Get food listings (with auth)
curl -X GET http://localhost:5000/api/food \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to all requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Register
const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

// Get nearby food
const getNearbyFood = async (location) => {
  const response = await api.post('/food/nearby', location);
  return response.data;
};
```

---

## 📝 Notes

1. **Coordinates:** Always use [longitude, latitude] format for GeoJSON
2. **Dates:** Use ISO 8601 format (YYYY-MM-DDTHH:mm:ss.sssZ)
3. **Pagination:** Default limit is 10, max is 100
4. **File Uploads:** Use multipart/form-data for image uploads
5. **CORS:** Allowed origins configured on server

---

For issues or questions, check the main [README.md](../README.md) or open an issue on GitHub.

module.exports = {
  // API
  API_VERSION: '/api/v1',
  PORT: process.env.PORT || 5000,
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  JWT_COOKIE_EXPIRE: 7, // days
  
  // Pagination
  DEFAULT_PAGE_LIMIT: 20,
  MAX_PAGE_LIMIT: 100,
  
  // File Upload
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
  
  // Geolocation
  DEFAULT_RADIUS: 10000, // 10km in meters
  MAX_RADIUS: 50000, // 50km in meters
  
  // Food Expiry Thresholds (in hours)
  CRITICAL_EXPIRY: 2,
  URGENT_EXPIRY: 4,
  HIGH_EXPIRY: 8,
  
  // Rate Limiting
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100,
  
  // Roles
  ROLES: {
    ADMIN: 'admin',
    RESTAURANT: 'restaurant',
    NGO: 'ngo',
    PUBLIC: 'public'
  },
  
  // Status
  FOOD_STATUS: {
    AVAILABLE: 'available',
    CLAIMED: 'claimed',
    COMPLETED: 'completed',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled'
  },
  
  PICKUP_STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    FAILED: 'failed'
  },
  
  // Priority Levels
  PRIORITY: {
    CRITICAL: 'critical',
    URGENT: 'urgent',
    HIGH: 'high',
    NORMAL: 'normal'
  },
  
  // Notification Types
  NOTIFICATION_TYPES: {
    NEW_FOOD_LISTING: 'new_food_listing',
    PICKUP_ACCEPTED: 'pickup_accepted',
    PICKUP_COMPLETED: 'pickup_completed',
    PICKUP_CANCELLED: 'pickup_cancelled',
    EXPIRY_WARNING: 'expiry_warning',
    NGO_VERIFIED: 'ngo_verified',
    NGO_REJECTED: 'ngo_rejected',
    RATING_RECEIVED: 'rating_received',
    ACHIEVEMENT_UNLOCKED: 'achievement_unlocked',
    SYSTEM_MESSAGE: 'system_message'
  },
  
  // Carbon Calculation Constants
  CARBON_PER_KG: 2.5, // kg CO2 per kg of food
  WATER_PER_KG: 25, // liters per kg of food
  AVG_MEAL_WEIGHT: 0.5, // kg per meal
  
  // Verification Status
  VERIFICATION_STATUS: {
    PENDING: 'pending',
    VERIFIED: 'verified',
    REJECTED: 'rejected'
  }
};

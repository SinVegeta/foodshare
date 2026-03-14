const mongoose = require('mongoose');

const foodListingSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  restaurantName: {
    type: String,
    required: true
  },
  foodName: {
    type: String,
    required: [true, 'Please provide food name'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Cooked Meals', 'Bakery', 'Dairy', 'Fruits & Vegetables', 'Packaged Food', 'Other'],
    required: true
  },
  quantity: {
    value: { 
      type: Number, 
      required: true, 
      min: [1, 'Quantity must be at least 1'] 
    },
    unit: { 
      type: String, 
      enum: ['kg', 'liters', 'pieces', 'plates'], 
      required: true 
    }
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  images: [{
    url: String,
    publicId: String
  }],
  preparedAt: {
    type: Date,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    validate: {
      validator: function(v) {
        return v > this.preparedAt;
      },
      message: 'Expiry time must be after preparation time'
    }
  },
  pickupWindow: {
    start: { 
      type: Date, 
      required: true 
    },
    end: { 
      type: Date, 
      required: true,
      validate: {
        validator: function(v) {
          return v > this.pickupWindow.start;
        },
        message: 'Pickup end time must be after start time'
      }
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  address: String,
  status: {
    type: String,
    enum: ['available', 'claimed', 'completed', 'expired', 'cancelled'],
    default: 'available'
  },
  priority: {
    type: String,
    enum: ['critical', 'urgent', 'high', 'normal'],
    default: 'normal'
  },
  storageInstructions: {
    temperature: { 
      type: String, 
      enum: ['refrigerated', 'frozen', 'room_temp'] 
    },
    specialInstructions: String
  },
  dietaryInfo: {
    isVegetarian: { type: Boolean, default: false },
    isVegan: { type: Boolean, default: false },
    isHalal: { type: Boolean, default: false },
    isKosher: { type: Boolean, default: false },
    allergens: [String],
    spiceLevel: { 
      type: String, 
      enum: ['mild', 'medium', 'spicy', 'very_spicy'] 
    }
  },
  estimatedServings: Number,
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    default: null
  },
  claimedAt: Date,
  matchedNGOs: [{
    ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
    distance: Number,
    score: Number,
    notifiedAt: Date
  }],
  views: { 
    type: Number, 
    default: 0 
  },
  autoExpiry: {
    enabled: { type: Boolean, default: true },
    predictedExpiry: Date,
    confidence: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
foodListingSchema.index({ restaurant: 1 });
foodListingSchema.index({ location: '2dsphere' });
foodListingSchema.index({ status: 1 });
foodListingSchema.index({ expiresAt: 1 });
foodListingSchema.index({ status: 1, expiresAt: 1 });
foodListingSchema.index({ status: 1, location: '2dsphere' });
foodListingSchema.index({ priority: 1 });
foodListingSchema.index({ createdAt: -1 });

// Virtual for time remaining
foodListingSchema.virtual('timeRemaining').get(function() {
  return this.expiresAt - Date.now();
});

// Virtual for expiring soon check
foodListingSchema.virtual('isExpiringSoon').get(function() {
  const hoursRemaining = this.timeRemaining / (1000 * 60 * 60);
  return hoursRemaining < 2;
});

// Virtual for can be claimed
foodListingSchema.virtual('canBeClaimed').get(function() {
  return this.status === 'available' && this.expiresAt > Date.now();
});

// Pre-save middleware to calculate priority
foodListingSchema.pre('save', function(next) {
  if (this.expiresAt) {
    const hoursToExpiry = (this.expiresAt - Date.now()) / (1000 * 60 * 60);
    
    if (hoursToExpiry < 2) {
      this.priority = 'critical';
    } else if (hoursToExpiry < 4) {
      this.priority = 'urgent';
    } else if (hoursToExpiry < 8) {
      this.priority = 'high';
    } else {
      this.priority = 'normal';
    }
  }
  next();
});

// Static method to find nearby available food
foodListingSchema.statics.findNearbyAvailable = async function(coordinates, maxDistance = 10000) {
  return this.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: coordinates
        },
        distanceField: 'distance',
        maxDistance: maxDistance,
        spherical: true,
        query: { 
          status: 'available', 
          expiresAt: { $gt: new Date() } 
        }
      }
    },
    {
      $sort: { priority: -1, expiresAt: 1 }
    },
    {
      $limit: 50
    }
  ]);
};

// Static method to find expiring soon
foodListingSchema.statics.findExpiringSoon = async function(hours = 2) {
  const expiryThreshold = new Date(Date.now() + hours * 60 * 60 * 1000);
  return this.find({
    status: 'available',
    expiresAt: { $lte: expiryThreshold, $gt: new Date() }
  }).populate('restaurant', 'businessName contactPerson');
};

// Method to claim by NGO
foodListingSchema.methods.claimByNGO = async function(ngoId) {
  if (this.status !== 'available') {
    throw new Error('Food listing is not available');
  }
  
  this.status = 'claimed';
  this.claimedBy = ngoId;
  this.claimedAt = Date.now();
  
  await this.save();
  return this;
};

// Method to complete
foodListingSchema.methods.complete = async function() {
  this.status = 'completed';
  await this.save();
  return this;
};

// Method to cancel
foodListingSchema.methods.cancel = async function() {
  this.status = 'cancelled';
  this.claimedBy = null;
  this.claimedAt = null;
  await this.save();
  return this;
};

// Method to expire
foodListingSchema.methods.expire = async function() {
  this.status = 'expired';
  await this.save();
  return this;
};

module.exports = mongoose.model('FoodListing', foodListingSchema);

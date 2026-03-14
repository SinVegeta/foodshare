const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  businessName: {
    type: String,
    required: [true, 'Please provide business name'],
    trim: true
  },
  businessLicense: {
    type: String,
    required: [true, 'Please provide business license number'],
    unique: true
  },
  cuisineType: [{
    type: String,
    enum: ['Indian', 'Chinese', 'Italian', 'Mexican', 'American', 'Continental', 'Thai', 'Japanese', 'Other']
  }],
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'India' }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: [true, 'Please provide location coordinates'],
      validate: {
        validator: function(v) {
          return v.length === 2 && 
                 v[0] >= -180 && v[0] <= 180 && 
                 v[1] >= -90 && v[1] <= 90;
        },
        message: 'Invalid coordinates format [longitude, latitude]'
      }
    }
  },
  contactPerson: {
    name: String,
    phone: String,
    designation: String
  },
  operatingHours: {
    monday: { open: String, close: String, closed: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
    friday: { open: String, close: String, closed: { type: Boolean, default: false } },
    saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
    sunday: { open: String, close: String, closed: { type: Boolean, default: false } }
  },
  certifications: [{
    name: String,
    url: String,
    verifiedAt: Date
  }],
  stats: {
    totalDonations: { type: Number, default: 0 },
    totalFoodDonated: { type: Number, default: 0 }, // in kg
    carbonSaved: { type: Number, default: 0 }, // in kg CO2
    peopleServed: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 }
  },
  donationPreferences: {
    autoAcceptNGO: { type: Boolean, default: false },
    maxDistance: { type: Number, default: 10 },
    preferredNGOs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NGO' }]
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
restaurantSchema.index({ userId: 1 }, { unique: true });
restaurantSchema.index({ location: '2dsphere' });
restaurantSchema.index({ businessLicense: 1 }, { unique: true });
restaurantSchema.index({ 'stats.totalDonations': -1 });
restaurantSchema.index({ 'stats.carbonSaved': -1 });

// Virtual populate for food listings
restaurantSchema.virtual('foodListings', {
  ref: 'FoodListing',
  localField: '_id',
  foreignField: 'restaurant'
});

// Virtual for average rating
restaurantSchema.virtual('averageRating').get(function() {
  if (this.stats.totalRatings === 0) return 0;
  return (this.stats.rating / this.stats.totalRatings).toFixed(1);
});

// Virtual for full address
restaurantSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} - ${this.address.zipCode}`;
});

// Static method to get leaderboard
restaurantSchema.statics.getLeaderboard = async function(limit = 10) {
  return this.find({ isAvailable: true })
    .sort({ 'stats.totalDonations': -1 })
    .limit(limit)
    .select('businessName stats address location')
    .populate('userId', 'name avatar');
};

// Static method to find nearby restaurants
restaurantSchema.statics.findNearby = async function(coordinates, maxDistance = 10000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    isAvailable: true
  });
};

// Method to update stats after donation
restaurantSchema.methods.updateDonationStats = async function(foodWeight, carbonSaved, peopleServed, rating) {
  this.stats.totalDonations += 1;
  this.stats.totalFoodDonated += foodWeight;
  this.stats.carbonSaved += carbonSaved;
  this.stats.peopleServed += peopleServed;
  if (rating) {
    this.stats.rating += rating;
    this.stats.totalRatings += 1;
  }
  await this.save();
};

module.exports = mongoose.model('Restaurant', restaurantSchema);

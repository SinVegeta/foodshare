const mongoose = require('mongoose');

const ngoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  organizationName: {
    type: String,
    required: [true, 'Please provide organization name'],
    trim: true
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please provide registration number'],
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
    max: new Date().getFullYear(),
    required: true
  },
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
  coverageArea: {
    radius: { type: Number, default: 15 },
    regions: [String]
  },
  documents: {
    registrationCertificate: {
      url: String,
      verifiedAt: Date,
      verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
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
    storageCapacity: { type: Number, default: 100 }
  },
  availability: {
    monday: { available: { type: Boolean, default: true }, slots: [String] },
    tuesday: { available: { type: Boolean, default: true }, slots: [String] },
    wednesday: { available: { type: Boolean, default: true }, slots: [String] },
    thursday: { available: { type: Boolean, default: true }, slots: [String] },
    friday: { available: { type: Boolean, default: true }, slots: [String] },
    saturday: { available: { type: Boolean, default: true }, slots: [String] },
    sunday: { available: { type: Boolean, default: true }, slots: [String] }
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedAt: Date,
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  stats: {
    totalPickups: { type: Number, default: 0 },
    totalFoodCollected: { type: Number, default: 0 },
    peopleServed: { type: Number, default: 0 },
    completionRate: { type: Number, default: 100 },
    averageResponseTime: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  currentlyAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
ngoSchema.index({ userId: 1 }, { unique: true });
ngoSchema.index({ location: '2dsphere' });
ngoSchema.index({ registrationNumber: 1 }, { unique: true });
ngoSchema.index({ verificationStatus: 1 });
ngoSchema.index({ verificationStatus: 1, location: '2dsphere' });

// Virtual populate for pickup requests
ngoSchema.virtual('pickupRequests', {
  ref: 'PickupRequest',
  localField: '_id',
  foreignField: 'ngo'
});

// Virtual for verification status
ngoSchema.virtual('isVerified').get(function() {
  return this.verificationStatus === 'verified';
});

// Virtual for average rating
ngoSchema.virtual('averageRating').get(function() {
  if (this.stats.totalRatings === 0) return 0;
  return (this.stats.rating / this.stats.totalRatings).toFixed(1);
});

// Virtual for full address
ngoSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} - ${this.address.zipCode}`;
});

// Static method to find nearby NGOs
ngoSchema.statics.findNearby = async function(coordinates, maxDistance = 10000) {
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
    verificationStatus: 'verified',
    isActive: true,
    currentlyAvailable: true
  });
};

// Static method to get pending verifications
ngoSchema.statics.getPendingVerifications = async function() {
  return this.find({ verificationStatus: 'pending' })
    .populate('userId', 'name email phone')
    .sort({ createdAt: -1 });
};

// Method to verify NGO
ngoSchema.methods.verify = async function(adminId) {
  this.verificationStatus = 'verified';
  this.verifiedAt = Date.now();
  this.verifiedBy = adminId;
  await this.save();
  return this;
};

// Method to reject NGO
ngoSchema.methods.reject = async function(reason, adminId) {
  this.verificationStatus = 'rejected';
  this.rejectionReason = reason;
  this.verifiedBy = adminId;
  await this.save();
  return this;
};

// Method to update stats after pickup
ngoSchema.methods.updatePickupStats = async function(foodWeight, peopleServed, responseTime, rating) {
  this.stats.totalPickups += 1;
  this.stats.totalFoodCollected += foodWeight;
  this.stats.peopleServed += peopleServed;
  
  // Update average response time
  const totalResponseTime = this.stats.averageResponseTime * (this.stats.totalPickups - 1);
  this.stats.averageResponseTime = (totalResponseTime + responseTime) / this.stats.totalPickups;
  
  if (rating) {
    this.stats.rating += rating;
    this.stats.totalRatings += 1;
  }
  
  await this.save();
};

module.exports = mongoose.model('NGO', ngoSchema);

const mongoose = require('mongoose');

const pickupRequestSchema = new mongoose.Schema({
  foodListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'failed'],
    default: 'pending'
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
    distance: Number,
    duration: Number,
    polyline: String,
    steps: [String]
  },
  pickupDetails: {
    volunteerName: String,
    volunteerPhone: String,
    vehicleNumber: String,
    photoProof: String,
    signature: String
  },
  verification: {
    qrCode: String,
    verified: { type: Boolean, default: false },
    verifiedAt: Date,
    verificationMethod: { 
      type: String, 
      enum: ['qr', 'manual', 'photo'] 
    }
  },
  feedback: {
    restaurantRating: { 
      type: Number, 
      min: 1, 
      max: 5 
    },
    restaurantComment: String,
    ngoRating: { 
      type: Number, 
      min: 1, 
      max: 5 
    },
    ngoComment: String,
    foodQuality: { 
      type: String, 
      enum: ['excellent', 'good', 'acceptable', 'poor'] 
    }
  },
  actualQuantity: {
    value: Number,
    unit: String
  },
  issues: [{
    reportedBy: { 
      type: String, 
      enum: ['restaurant', 'ngo'] 
    },
    issue: String,
    reportedAt: { type: Date, default: Date.now },
    resolvedAt: Date
  }],
  cancellationReason: String,
  cancelledBy: { 
    type: String, 
    enum: ['restaurant', 'ngo', 'admin'] 
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pickupRequestSchema.index({ foodListing: 1 });
pickupRequestSchema.index({ restaurant: 1 });
pickupRequestSchema.index({ ngo: 1 });
pickupRequestSchema.index({ status: 1 });
pickupRequestSchema.index({ ngo: 1, status: 1 });
pickupRequestSchema.index({ restaurant: 1, status: 1 });
pickupRequestSchema.index({ requestedAt: -1 });

// Virtual for response time
pickupRequestSchema.virtual('responseTime').get(function() {
  if (!this.acceptedAt) return null;
  return (this.acceptedAt - this.requestedAt) / (1000 * 60); // in minutes
});

// Virtual for is overdue
pickupRequestSchema.virtual('isOverdue').get(function() {
  if (!this.scheduledPickupTime || this.status === 'completed') return false;
  return Date.now() > this.scheduledPickupTime;
});

// Virtual for duration
pickupRequestSchema.virtual('totalDuration').get(function() {
  if (!this.completedAt) return null;
  return (this.completedAt - this.requestedAt) / (1000 * 60); // in minutes
});

// Method to accept pickup
pickupRequestSchema.methods.accept = async function(scheduledTime) {
  if (this.status !== 'pending') {
    throw new Error('Cannot accept pickup - invalid status');
  }
  
  this.status = 'accepted';
  this.acceptedAt = Date.now();
  this.scheduledPickupTime = scheduledTime;
  
  await this.save();
  return this;
};

// Method to start pickup
pickupRequestSchema.methods.startPickup = async function(volunteerDetails) {
  if (this.status !== 'accepted') {
    throw new Error('Cannot start pickup - must be accepted first');
  }
  
  this.status = 'in_progress';
  this.actualPickupTime = Date.now();
  this.pickupDetails = volunteerDetails;
  
  await this.save();
  return this;
};

// Method to complete pickup
pickupRequestSchema.methods.complete = async function(completionData) {
  if (this.status !== 'in_progress') {
    throw new Error('Cannot complete pickup - must be in progress');
  }
  
  this.status = 'completed';
  this.completedAt = Date.now();
  
  if (completionData.actualQuantity) {
    this.actualQuantity = completionData.actualQuantity;
  }
  
  if (completionData.verification) {
    this.verification = {
      ...this.verification,
      ...completionData.verification,
      verified: true,
      verifiedAt: Date.now()
    };
  }
  
  await this.save();
  return this;
};

// Method to cancel pickup
pickupRequestSchema.methods.cancel = async function(reason, cancelledBy) {
  if (this.status === 'completed') {
    throw new Error('Cannot cancel completed pickup');
  }
  
  this.status = 'cancelled';
  this.cancellationReason = reason;
  this.cancelledBy = cancelledBy;
  
  await this.save();
  return this;
};

// Method to add issue
pickupRequestSchema.methods.addIssue = async function(issue, reportedBy) {
  this.issues.push({
    issue,
    reportedBy,
    reportedAt: Date.now()
  });
  
  await this.save();
  return this;
};

// Static method to get active pickups for NGO
pickupRequestSchema.statics.getActivePickups = async function(ngoId) {
  return this.find({
    ngo: ngoId,
    status: { $in: ['accepted', 'in_progress'] }
  })
    .populate('foodListing', 'foodName quantity expiresAt location')
    .populate('restaurant', 'businessName address contactPerson')
    .sort({ scheduledPickupTime: 1 });
};

// Static method to get pending requests for restaurant
pickupRequestSchema.statics.getPendingRequests = async function(restaurantId) {
  return this.find({
    restaurant: restaurantId,
    status: 'pending'
  })
    .populate('ngo', 'organizationName contactPerson')
    .populate('foodListing', 'foodName quantity')
    .sort({ requestedAt: -1 });
};

module.exports = mongoose.model('PickupRequest', pickupRequestSchema);

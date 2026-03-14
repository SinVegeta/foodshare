const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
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
  foodListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true
  },
  pickupRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PickupRequest',
    required: true
  },
  foodDetails: {
    name: { type: String, required: true },
    category: String,
    quantity: {
      value: { type: Number, required: true },
      unit: { type: String, required: true }
    }
  },
  impact: {
    carbonSaved: { type: Number, default: 0 },
    waterSaved: { type: Number, default: 0 },
    peopleServed: { type: Number, default: 0 },
    mealsProvided: { type: Number, default: 0 }
  },
  timing: {
    listedAt: Date,
    claimedAt: Date,
    completedAt: Date,
    totalDuration: Number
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
    url: String,
    generatedAt: Date
  }],
  donatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
donationSchema.index({ restaurant: 1 });
donationSchema.index({ ngo: 1 });
donationSchema.index({ donatedAt: -1 });
donationSchema.index({ restaurant: 1, donatedAt: -1 });
donationSchema.index({ ngo: 1, donatedAt: -1 });

// Virtual for formatted impact
donationSchema.virtual('impactSummary').get(function() {
  return {
    carbon: `${this.impact.carbonSaved.toFixed(2)} kg CO2`,
    water: `${this.impact.waterSaved.toFixed(0)} liters`,
    people: `${this.impact.peopleServed} people`,
    meals: `${this.impact.mealsProvided} meals`
  };
});

// Static method to calculate total platform impact
donationSchema.statics.getTotalImpact = async function() {
  const result = await this.aggregate([
    {
      $group: {
        _id: null,
        totalDonations: { $sum: 1 },
        totalCarbonSaved: { $sum: '$impact.carbonSaved' },
        totalWaterSaved: { $sum: '$impact.waterSaved' },
        totalPeopleServed: { $sum: '$impact.peopleServed' },
        totalMeals: { $sum: '$impact.mealsProvided' }
      }
    }
  ]);
  
  return result[0] || {
    totalDonations: 0,
    totalCarbonSaved: 0,
    totalWaterSaved: 0,
    totalPeopleServed: 0,
    totalMeals: 0
  };
};

// Static method to get leaderboard
donationSchema.statics.getLeaderboard = async function(limit = 10) {
  return this.aggregate([
    {
      $group: {
        _id: '$restaurant',
        totalDonations: { $sum: 1 },
        totalCarbonSaved: { $sum: '$impact.carbonSaved' },
        totalPeopleServed: { $sum: '$impact.peopleServed' }
      }
    },
    {
      $sort: { totalDonations: -1 }
    },
    {
      $limit: limit
    },
    {
      $lookup: {
        from: 'restaurants',
        localField: '_id',
        foreignField: '_id',
        as: 'restaurantInfo'
      }
    },
    {
      $unwind: '$restaurantInfo'
    },
    {
      $project: {
        businessName: '$restaurantInfo.businessName',
        totalDonations: 1,
        totalCarbonSaved: 1,
        totalPeopleServed: 1,
        location: '$restaurantInfo.location'
      }
    }
  ]);
};

// Static method to get donations by date range
donationSchema.statics.getDonationsByDateRange = async function(startDate, endDate, filters = {}) {
  const query = {
    donatedAt: {
      $gte: startDate,
      $lte: endDate
    },
    ...filters
  };
  
  return this.find(query)
    .populate('restaurant', 'businessName')
    .populate('ngo', 'organizationName')
    .populate('foodListing', 'foodName category')
    .sort({ donatedAt: -1 });
};

// Static method to get monthly statistics
donationSchema.statics.getMonthlyStats = async function(year, month) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  const stats = await this.aggregate([
    {
      $match: {
        donatedAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: { $dayOfMonth: '$donatedAt' },
        count: { $sum: 1 },
        carbonSaved: { $sum: '$impact.carbonSaved' },
        peopleServed: { $sum: '$impact.peopleServed' }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);
  
  return stats;
};

// Method to calculate carbon savings
donationSchema.methods.calculateCarbonSavings = function() {
  // Average carbon footprint per kg of food waste
  const carbonPerKg = 2.5; // kg CO2 per kg of food
  const waterPerKg = 25; // liters per kg of food
  
  const foodWeight = this.foodDetails.quantity.value;
  let weightInKg = foodWeight;
  
  // Convert to kg if necessary
  if (this.foodDetails.quantity.unit === 'liters') {
    weightInKg = foodWeight * 1; // Approximate conversion
  } else if (this.foodDetails.quantity.unit === 'plates') {
    weightInKg = foodWeight * 0.5; // Average 500g per plate
  }
  
  this.impact.carbonSaved = weightInKg * carbonPerKg;
  this.impact.waterSaved = weightInKg * waterPerKg;
  
  return this;
};

// Method to estimate people served
donationSchema.methods.estimatePeopleServed = function() {
  const foodWeight = this.foodDetails.quantity.value;
  let meals = 0;
  
  if (this.foodDetails.quantity.unit === 'kg') {
    meals = Math.floor(foodWeight / 0.5); // 500g per meal
  } else if (this.foodDetails.quantity.unit === 'plates') {
    meals = foodWeight;
  } else if (this.foodDetails.quantity.unit === 'pieces') {
    meals = foodWeight * 0.5; // Estimate
  }
  
  this.impact.mealsProvided = meals;
  this.impact.peopleServed = meals; // 1 meal per person
  
  return this;
};

// Pre-save hook to calculate impact
donationSchema.pre('save', function(next) {
  if (this.isNew) {
    this.calculateCarbonSavings();
    this.estimatePeopleServed();
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);

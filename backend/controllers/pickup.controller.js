const PickupRequest = require('../models/PickupRequest');
const FoodListing = require('../models/FoodListing');
const Restaurant = require('../models/Restaurant');
const NGO = require('../models/NGO');
const Donation = require('../models/Donation');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/error.middleware');
const { NOTIFICATION_TYPES } = require('../config/constants');

// @desc    Create pickup request
// @route   POST /api/pickup
// @access  Private (NGO)
exports.createPickupRequest = asyncHandler(async (req, res, next) => {
  const { foodListingId, scheduledPickupTime } = req.body;

  const ngo = await NGO.findOne({ userId: req.user._id });

  if (!ngo) {
    return res.status(404).json({
      success: false,
      message: 'NGO profile not found'
    });
  }

  // Check if NGO is verified
  if (ngo.verificationStatus !== 'verified') {
    return res.status(403).json({
      success: false,
      message: 'Your NGO must be verified to request pickups'
    });
  }

  // Get food listing
  const foodListing = await FoodListing.findById(foodListingId);

  if (!foodListing) {
    return res.status(404).json({
      success: false,
      message: 'Food listing not found'
    });
  }

  // Check if food is available
  if (foodListing.status !== 'available') {
    return res.status(400).json({
      success: false,
      message: 'Food listing is not available'
    });
  }

  // Check if food is expired
  if (foodListing.expiresAt < Date.now()) {
    return res.status(400).json({
      success: false,
      message: 'Food listing has expired'
    });
  }

  // Claim the food listing
  await foodListing.claimByNGO(ngo._id);

  // Create pickup request
  const pickupRequest = await PickupRequest.create({
    foodListing: foodListingId,
    restaurant: foodListing.restaurant,
    ngo: ngo._id,
    status: 'accepted',
    acceptedAt: Date.now(),
    scheduledPickupTime: scheduledPickupTime || Date.now() + 30 * 60 * 1000 // 30 min from now
  });

  // Get restaurant for notification
  const restaurant = await Restaurant.findById(foodListing.restaurant);

  // Notify restaurant
  await Notification.create({
    user: restaurant.userId,
    type: NOTIFICATION_TYPES.PICKUP_ACCEPTED,
    title: 'Pickup Request Accepted',
    message: `${ngo.organizationName} has accepted your food donation`,
    data: {
      pickupRequestId: pickupRequest._id,
      ngoId: ngo._id,
      foodListingId: foodListing._id
    },
    priority: 'high',
    actionUrl: `/pickup/${pickupRequest._id}`,
    actionLabel: 'View Details'
  });

  res.status(201).json({
    success: true,
    message: 'Pickup request created successfully',
    data: pickupRequest
  });
});

// @desc    Get all pickup requests
// @route   GET /api/pickup
// @access  Private
exports.getPickupRequests = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;

  let query = {};

  // Filter based on user role
  if (req.user.role === 'restaurant') {
    const restaurant = await Restaurant.findOne({ userId: req.user._id });
    query.restaurant = restaurant._id;
  } else if (req.user.role === 'ngo') {
    const ngo = await NGO.findOne({ userId: req.user._id });
    query.ngo = ngo._id;
  }

  if (status) {
    query.status = status;
  }

  const pickupRequests = await PickupRequest.find(query)
    .populate('foodListing', 'foodName quantity expiresAt category')
    .populate('restaurant', 'businessName address contactPerson')
    .populate('ngo', 'organizationName contactPerson')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((page - 1) * limit);

  const total = await PickupRequest.countDocuments(query);

  res.status(200).json({
    success: true,
    count: pickupRequests.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: pickupRequests
  });
});

// @desc    Get single pickup request
// @route   GET /api/pickup/:id
// @access  Private
exports.getPickupRequest = asyncHandler(async (req, res, next) => {
  const pickupRequest = await PickupRequest.findById(req.params.id)
    .populate('foodListing')
    .populate('restaurant', 'businessName address contactPerson location')
    .populate('ngo', 'organizationName contactPerson location');

  if (!pickupRequest) {
    return res.status(404).json({
      success: false,
      message: 'Pickup request not found'
    });
  }

  res.status(200).json({
    success: true,
    data: pickupRequest
  });
});

// @desc    Start pickup (NGO marks as in progress)
// @route   PUT /api/pickup/:id/start
// @access  Private (NGO)
exports.startPickup = asyncHandler(async (req, res, next) => {
  const pickupRequest = await PickupRequest.findById(req.params.id);

  if (!pickupRequest) {
    return res.status(404).json({
      success: false,
      message: 'Pickup request not found'
    });
  }

  const ngo = await NGO.findOne({ userId: req.user._id });

  if (pickupRequest.ngo.toString() !== ngo._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized'
    });
  }

  await pickupRequest.startPickup(req.body);

  res.status(200).json({
    success: true,
    message: 'Pickup started',
    data: pickupRequest
  });
});

// @desc    Complete pickup
// @route   PUT /api/pickup/:id/complete
// @access  Private (NGO)
exports.completePickup = asyncHandler(async (req, res, next) => {
  const pickupRequest = await PickupRequest.findById(req.params.id)
    .populate('foodListing')
    .populate('restaurant')
    .populate('ngo');

  if (!pickupRequest) {
    return res.status(404).json({
      success: false,
      message: 'Pickup request not found'
    });
  }

  const ngo = await NGO.findOne({ userId: req.user._id });

  if (pickupRequest.ngo._id.toString() !== ngo._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized'
    });
  }

  // Normalize quantity payload so completion works for both number and object formats.
  let normalizedActualQuantity;
  if (req.body.actualQuantity !== undefined && req.body.actualQuantity !== null && req.body.actualQuantity !== '') {
    if (typeof req.body.actualQuantity === 'number' || typeof req.body.actualQuantity === 'string') {
      const parsedValue = Number(req.body.actualQuantity);
      if (Number.isNaN(parsedValue) || parsedValue <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Actual quantity must be a positive number'
        });
      }

      normalizedActualQuantity = {
        value: parsedValue,
        unit: pickupRequest.foodListing?.quantity?.unit || 'kg'
      };
    } else if (typeof req.body.actualQuantity === 'object') {
      const parsedValue = Number(req.body.actualQuantity.value);
      if (Number.isNaN(parsedValue) || parsedValue <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Actual quantity value must be a positive number'
        });
      }

      normalizedActualQuantity = {
        value: parsedValue,
        unit: req.body.actualQuantity.unit || pickupRequest.foodListing?.quantity?.unit || 'kg'
      };
    }
  }

  // Complete the pickup
  await pickupRequest.complete({
    ...req.body,
    actualQuantity: normalizedActualQuantity
  });

  // Update food listing status
  await pickupRequest.foodListing.complete();

  // Create donation record
  const completedQuantity = pickupRequest.actualQuantity || pickupRequest.foodListing.quantity;

  const donation = await Donation.create({
    restaurant: pickupRequest.restaurant._id,
    ngo: ngo._id,
    foodListing: pickupRequest.foodListing._id,
    pickupRequest: pickupRequest._id,
    foodDetails: {
      name: pickupRequest.foodListing.foodName,
      category: pickupRequest.foodListing.category,
      quantity: completedQuantity
    },
    timing: {
      listedAt: pickupRequest.foodListing.createdAt,
      claimedAt: pickupRequest.acceptedAt,
      completedAt: Date.now(),
      totalDuration: (Date.now() - pickupRequest.requestedAt) / (1000 * 60)
    },
    ratings: {
      restaurantRating: pickupRequest.feedback?.restaurantRating,
      ngoRating: pickupRequest.feedback?.ngoRating
    },
    verified: true
  });

  // Update restaurant stats
  await pickupRequest.restaurant.updateDonationStats(
    donation.foodDetails.quantity.value,
    donation.impact.carbonSaved,
    donation.impact.peopleServed,
    pickupRequest.feedback?.ngoRating
  );

  // Update NGO stats
  await ngo.updatePickupStats(
    donation.foodDetails.quantity.value,
    donation.impact.peopleServed,
    pickupRequest.responseTime,
    pickupRequest.feedback?.restaurantRating
  );

  // Notify restaurant
  await Notification.create({
    user: pickupRequest.restaurant.userId,
    type: NOTIFICATION_TYPES.PICKUP_COMPLETED,
    title: 'Donation Completed',
    message: `Your donation has been successfully picked up by ${ngo.organizationName}`,
    data: {
      donationId: donation._id,
      impact: donation.impact
    },
    priority: 'medium',
    actionUrl: `/donations/${donation._id}`,
    actionLabel: 'View Impact'
  });

  res.status(200).json({
    success: true,
    message: 'Pickup completed successfully',
    data: {
      pickupRequest,
      donation
    }
  });
});

// @desc    Cancel pickup
// @route   PUT /api/pickup/:id/cancel
// @access  Private (NGO or Restaurant)
exports.cancelPickup = asyncHandler(async (req, res, next) => {
  const pickupRequest = await PickupRequest.findById(req.params.id)
    .populate('foodListing');

  if (!pickupRequest) {
    return res.status(404).json({
      success: false,
      message: 'Pickup request not found'
    });
  }

  const { reason } = req.body;

  let cancelledBy;
  if (req.user.role === 'restaurant') {
    const restaurant = await Restaurant.findOne({ userId: req.user._id });
    if (pickupRequest.restaurant.toString() !== restaurant._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    cancelledBy = 'restaurant';
  } else if (req.user.role === 'ngo') {
    const ngo = await NGO.findOne({ userId: req.user._id });
    if (pickupRequest.ngo.toString() !== ngo._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    cancelledBy = 'ngo';
  }

  await pickupRequest.cancel(reason, cancelledBy);
  
  // Make food listing available again
  await pickupRequest.foodListing.cancel();

  res.status(200).json({
    success: true,
    message: 'Pickup cancelled',
    data: pickupRequest
  });
});

// @desc    Get active pickups for NGO
// @route   GET /api/pickup/ngo/active
// @access  Private (NGO)
exports.getActivePickups = asyncHandler(async (req, res, next) => {
  const ngo = await NGO.findOne({ userId: req.user._id });

  const pickups = await PickupRequest.getActivePickups(ngo._id);

  res.status(200).json({
    success: true,
    count: pickups.length,
    data: pickups
  });
});

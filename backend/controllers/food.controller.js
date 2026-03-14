const FoodListing = require('../models/FoodListing');
const Restaurant = require('../models/Restaurant');
const NGO = require('../models/NGO');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/error.middleware');
const { DEFAULT_RADIUS, NOTIFICATION_TYPES } = require('../config/constants');

// @desc    Create food listing
// @route   POST /api/food
// @access  Private (Restaurant)
exports.createFoodListing = asyncHandler(async (req, res, next) => {
  const restaurant = await Restaurant.findOne({ userId: req.user._id });

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: 'Restaurant profile not found'
    });
  }

  const {
    foodName,
    category,
    quantity,
    description,
    preparedAt,
    expiresAt,
    pickupWindow,
    storageInstructions,
    dietaryInfo,
    estimatedServings,
    pickupInstructions
  } = req.body;

  // Accept simplified frontend payload and normalize to model shape.
  const normalizedFoodName = foodName || req.body.foodType;
  const normalizedCategory = category || 'Other';
  const normalizedQuantity =
    quantity && typeof quantity === 'object'
      ? quantity
      : {
          value: Number(req.body.quantity),
          unit: req.body.unit || 'kg'
        };

  const normalizedPreparedAt = preparedAt ? new Date(preparedAt) : new Date();
  const normalizedExpiresAt = expiresAt
    ? new Date(expiresAt)
    : new Date(Date.now() + 4 * 60 * 60 * 1000);

  const normalizedPickupWindow = pickupWindow || {
    start: new Date(),
    end: normalizedExpiresAt
  };

  const foodListing = await FoodListing.create({
    foodName: normalizedFoodName,
    category: normalizedCategory,
    quantity: normalizedQuantity,
    description,
    preparedAt: normalizedPreparedAt,
    expiresAt: normalizedExpiresAt,
    pickupWindow: normalizedPickupWindow,
    storageInstructions,
    dietaryInfo,
    estimatedServings,
    pickupInstructions,
    restaurant: restaurant._id,
    restaurantName: restaurant.businessName,
    location: restaurant.location,
    address: restaurant.fullAddress
  });

  // Find and notify nearby NGOs
  const nearbyNGOs = await NGO.findNearby(
    restaurant.location.coordinates,
    restaurant.donationPreferences.maxDistance * 1000
  );

  // Create notifications for nearby NGOs
  for (const ngo of nearbyNGOs) {
    await Notification.create({
      user: ngo.userId,
      type: NOTIFICATION_TYPES.NEW_FOOD_LISTING,
      title: 'New Food Available',
      message: `${restaurant.businessName} has listed ${foodListing.foodName}`,
      data: {
        foodListingId: foodListing._id,
        restaurantId: restaurant._id,
        distance: ngo.distance
      },
      priority: foodListing.priority,
      actionUrl: `/food/${foodListing._id}`,
      actionLabel: 'View Details'
    });
  }

  // TODO: Emit socket event for real-time notification

  res.status(201).json({
    success: true,
    message: 'Food listing created successfully',
    data: foodListing
  });
});

// @desc    Get all food listings with filters
// @route   GET /api/food
// @access  Public
exports.getFoodListings = asyncHandler(async (req, res, next) => {
  const {
    status,
    category,
    priority,
    lat,
    lng,
    radius,
    page = 1,
    limit = 20
  } = req.query;

  let query = {};

  // Filter by status
  if (status) {
    query.status = status;
  } else {
    query.status = 'available';
  }

  // Filter by category
  if (category) {
    query.category = category;
  }

  // Filter by priority
  if (priority) {
    query.priority = priority;
  }

  // Filter by expiry (not expired)
  query.expiresAt = { $gt: new Date() };

  let foodListings;

  // Geolocation query if coordinates provided
  if (lat && lng) {
    const maxDistance = radius ? parseInt(radius) * 1000 : DEFAULT_RADIUS;

    foodListings = await FoodListing.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: 'distance',
          maxDistance: maxDistance,
          spherical: true,
          query: query
        }
      },
      {
        $sort: { priority: -1, expiresAt: 1 }
      },
      {
        $skip: (page - 1) * limit
      },
      {
        $limit: parseInt(limit)
      }
    ]);
  } else {
    foodListings = await FoodListing.find(query)
      .sort({ priority: -1, expiresAt: 1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((page - 1) * limit)
      .populate('restaurant', 'businessName address contactPerson');
  }

  const total = await FoodListing.countDocuments(query);

  res.status(200).json({
    success: true,
    count: foodListings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: foodListings
  });
});

// @desc    Get single food listing
// @route   GET /api/food/:id
// @access  Public
exports.getFoodListing = asyncHandler(async (req, res, next) => {
  const foodListing = await FoodListing.findById(req.params.id)
    .populate('restaurant', 'businessName address contactPerson location operatingHours')
    .populate('claimedBy', 'organizationName contactPerson');

  if (!foodListing) {
    return res.status(404).json({
      success: false,
      message: 'Food listing not found'
    });
  }

  // Increment view count
  foodListing.views += 1;
  await foodListing.save();

  res.status(200).json({
    success: true,
    data: foodListing
  });
});

// @desc    Update food listing
// @route   PUT /api/food/:id
// @access  Private (Restaurant owner)
exports.updateFoodListing = asyncHandler(async (req, res, next) => {
  let foodListing = await FoodListing.findById(req.params.id);

  if (!foodListing) {
    return res.status(404).json({
      success: false,
      message: 'Food listing not found'
    });
  }

  // Check ownership
  const restaurant = await Restaurant.findOne({ userId: req.user._id });
  if (foodListing.restaurant.toString() !== restaurant._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this listing'
    });
  }

  // Don't allow updates if already claimed
  if (foodListing.status === 'claimed') {
    return res.status(400).json({
      success: false,
      message: 'Cannot update claimed listing'
    });
  }

  foodListing = await FoodListing.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    message: 'Food listing updated successfully',
    data: foodListing
  });
});

// @desc    Delete food listing
// @route   DELETE /api/food/:id
// @access  Private (Restaurant owner)
exports.deleteFoodListing = asyncHandler(async (req, res, next) => {
  const foodListing = await FoodListing.findById(req.params.id);

  if (!foodListing) {
    return res.status(404).json({
      success: false,
      message: 'Food listing not found'
    });
  }

  // Check ownership
  const restaurant = await Restaurant.findOne({ userId: req.user._id });
  if (foodListing.restaurant.toString() !== restaurant._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this listing'
    });
  }

  // Don't allow deletion if claimed or completed
  if (['claimed', 'completed'].includes(foodListing.status)) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete listing with current status'
    });
  }

  await foodListing.remove();

  res.status(200).json({
    success: true,
    message: 'Food listing deleted successfully'
  });
});

// @desc    Get restaurant's food listings
// @route   GET /api/food/restaurant/:restaurantId
// @access  Public
exports.getRestaurantFoodListings = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;

  let query = { restaurant: req.params.restaurantId };

  if (status) {
    query.status = status;
  }

  const foodListings = await FoodListing.find(query)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((page - 1) * limit);

  const total = await FoodListing.countDocuments(query);

  res.status(200).json({
    success: true,
    count: foodListings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: foodListings
  });
});

// @desc    Get current restaurant's food listings
// @route   GET /api/food/my/listings
// @access  Private (Restaurant)
exports.getMyFoodListings = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 50 } = req.query;

  const restaurant = await Restaurant.findOne({ userId: req.user._id });

  if (!restaurant) {
    return res.status(404).json({
      success: false,
      message: 'Restaurant profile not found'
    });
  }

  const query = { restaurant: restaurant._id };
  if (status) {
    query.status = status;
  }

  const foodListings = await FoodListing.find(query)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit, 10))
    .skip((page - 1) * limit);

  const total = await FoodListing.countDocuments(query);

  res.status(200).json({
    success: true,
    count: foodListings.length,
    total,
    page: parseInt(page, 10),
    pages: Math.ceil(total / limit),
    data: foodListings
  });
});

// @desc    Get available food for NGO
// @route   GET /api/food/nearby
// @access  Private (NGO)
exports.getNearbyFood = asyncHandler(async (req, res, next) => {
  const foodListings = await FoodListing.find({
    status: 'available',
    expiresAt: { $gt: new Date() }
  })
    .sort({ createdAt: -1, expiresAt: 1 })
    .populate('restaurant', 'businessName address contactPerson');

  res.status(200).json({
    success: true,
    count: foodListings.length,
    data: foodListings
  });
});

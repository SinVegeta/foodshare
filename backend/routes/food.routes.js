const express = require('express');
const router = express.Router();
const {
  createFoodListing,
  getFoodListings,
  getFoodListing,
  updateFoodListing,
  deleteFoodListing,
  getRestaurantFoodListings,
  getMyFoodListings,
  getNearbyFood
} = require('../controllers/food.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { createListingLimiter } = require('../middleware/rateLimit.middleware');

router
  .route('/')
  .get(getFoodListings)
  .post(protect, authorize('restaurant'), createListingLimiter, createFoodListing);

router.get('/nearby', protect, authorize('ngo'), getNearbyFood);

router.get('/my/listings', protect, authorize('restaurant'), getMyFoodListings);

router.get('/restaurant/:restaurantId', getRestaurantFoodListings);

router
  .route('/:id')
  .get(getFoodListing)
  .put(protect, authorize('restaurant'), updateFoodListing)
  .delete(protect, authorize('restaurant'), deleteFoodListing);

module.exports = router;

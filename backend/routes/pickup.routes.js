const express = require('express');
const router = express.Router();
const {
  createPickupRequest,
  getPickupRequests,
  getPickupRequest,
  startPickup,
  completePickup,
  cancelPickup,
  getActivePickups
} = require('../controllers/pickup.controller');
const { protect, authorize, checkNGOVerification } = require('../middleware/auth.middleware');
const { pickupLimiter } = require('../middleware/rateLimit.middleware');

router
  .route('/')
  .get(protect, getPickupRequests)
  .post(protect, authorize('ngo'), checkNGOVerification, pickupLimiter, createPickupRequest);

router.get('/ngo/active', protect, authorize('ngo'), checkNGOVerification, getActivePickups);

router.get('/:id', protect, getPickupRequest);
router.put('/:id/start', protect, authorize('ngo'), checkNGOVerification, startPickup);
router.put('/:id/complete', protect, authorize('ngo'), checkNGOVerification, completePickup);
router.put('/:id/cancel', protect, authorize('restaurant', 'ngo'), cancelPickup);

module.exports = router;

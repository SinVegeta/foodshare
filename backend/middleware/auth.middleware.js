const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

// Protect routes - Verify JWT token
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies (optional)
  else if (req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is active
    if (!req.user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route',
      error: error.message
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Check if NGO is verified
exports.checkNGOVerification = async (req, res, next) => {
  if (req.user.role === ROLES.NGO) {
    const NGO = require('../models/NGO');
    const ngo = await NGO.findOne({ userId: req.user._id });

    if (!ngo) {
      return res.status(404).json({
        success: false,
        message: 'NGO profile not found'
      });
    }

    if (ngo.verificationStatus !== 'verified') {
      return res.status(403).json({
        success: false,
        message: 'Your NGO is not verified yet. Please wait for admin approval.'
      });
    }

    req.ngo = ngo;
  }

  next();
};

// Check resource ownership
exports.checkOwnership = (model) => {
  return async (req, res, next) => {
    try {
      const Model = require(`../models/${model}`);
      const resource = await Model.findById(req.params.id);

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${model} not found`
        });
      }

      // Check ownership based on model type
      let isOwner = false;

      if (model === 'Restaurant' || model === 'NGO') {
        isOwner = resource.userId.toString() === req.user._id.toString();
      } else if (model === 'FoodListing') {
        const Restaurant = require('../models/Restaurant');
        const restaurant = await Restaurant.findOne({ userId: req.user._id });
        isOwner = resource.restaurant.toString() === restaurant._id.toString();
      }

      if (!isOwner && req.user.role !== ROLES.ADMIN) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to access this resource'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      next(error);
    }
  };
};

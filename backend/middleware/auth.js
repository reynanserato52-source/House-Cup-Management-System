const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

// Check if user is houseMeister for the house
exports.isHouseMeister = async (req, res, next) => {
  const House = require('../models/House');
  
  // Admin can always access
  if (req.user.role === 'admin') {
    return next();
  }
  
  // Check if user is houseMeister
  if (req.user.role === 'houseMeister') {
    const houseId = req.params.id;
    const house = await House.findById(houseId);
    
    if (!house) {
      return res.status(404).json({
        success: false,
        message: 'House not found'
      });
    }
    
    // House meister can only access their own house
    if (house.houseMeister && house.houseMeister.toString() === req.user._id.toString()) {
      return next();
    }
  }
  
  return res.status(403).json({
    success: false,
    message: 'House meister access required for this house'
  });
};

module.exports = {
  protect: exports.protect,
  authorize: exports.authorize,
  isAdmin: exports.isAdmin,
  isHouseMeister: exports.isHouseMeister
};

const User = require('../models/User');
const House = require('../models/House');
const ErrorResponse = require('../utils/errorResponse');
const jwt = require('jsonwebtoken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, usn, email, password, house } = req.body;
    
    if (!email || email.trim() === '') {
      return next(new ErrorResponse('Please provide email', 400));
    }
    
    const normalizedEmail = email.toLowerCase().trim();
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return next(new ErrorResponse('Please provide a valid email', 400));
    }
  
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return next(new ErrorResponse('Email already registered', 400));
    }

    // Check USN uniqueness if provided
    if (usn) {
      const existingUSN = await User.findOne({ usn });
      if (existingUSN) {
        return next(new ErrorResponse('USN already registered', 400));
      }
    }
  
    const user = await User.create({
      firstName,
      lastName,
      usn: usn || undefined,
      email: normalizedEmail,
      password,
      role: 'student',
      house
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { usn, password } = req.body;
    console.log('Login attempt for:', usn);

    if (!usn || !password) {
      return next(new ErrorResponse('Please provide USN and password', 400));
    }

    // Try to find user by USN first, then by email for admin
    let user = await User.findOne({ usn }).select('+password');
    console.log('User found by USN:', user ? 'yes' : 'no');

    if (!user) {
      user = await User.findOne({ email: usn.toLowerCase() }).select('+password');
      console.log('User found by email:', user ? 'yes' : 'no');
    }

    if (!user) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Check if account is active
    if (!user.isActive) {
      return next(new ErrorResponse('Account is deactivated', 401));
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    console.log('Password match:', isMatch);

    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    console.error('Login error:', err);
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('house');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Log user out / clear cookie
// @route   GET /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {}
  });
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      avatar: req.body.avatar
    };
    if (req.body.email) {
      fieldsToUpdate.email = req.body.email.toLowerCase().trim();
    }
  
    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    }).populate('house');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return next(new ErrorResponse('Current password is incorrect', 400));
    }

    user.password = newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  
  res
    .status(statusCode)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        usn: user.usn,
        email: user.email,
        role: user.role,
        house: user.house,
        avatar: user.avatar
      }
    });
};


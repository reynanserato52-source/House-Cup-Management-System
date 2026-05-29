const User = require('../models/User');
const House = require('../models/House');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
  try {
    const { role, house, isActive, search, page = 1, limit = 10 } = req.query;

    const query = {};
    if (role) query.role = role;
    if (house) query.house = house;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { usn: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .populate('house')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('house');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = async (req, res, next) => {
  try {
    let { firstName, lastName, usn, email, password, role, house, phone, avatar } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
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
      role,
      house,
      phone,
      avatar
    });

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    const userToUpdate = await User.findById(req.params.id);

    if (!userToUpdate) {
      return next(new ErrorResponse('User not found', 404));
    }

    const { firstName, lastName, usn, email, role, house, phone, avatar, isActive } = req.body;
    
    const updateData = { firstName, lastName, role, house, phone, avatar, isActive };
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingEmail = await User.findOne({ email: normalizedEmail, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return next(new ErrorResponse('Email already registered', 400));
      }
      updateData.email = normalizedEmail;
    }
    if (usn !== undefined) updateData.usn = usn;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('house');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get users by house
// @route   GET /api/users/house/:houseId
// @access  Private/Admin
exports.getUsersByHouse = async (req, res, next) => {
  try {
    const { houseId } = req.params;
    const { isActive } = req.query;

    const query = { house: houseId };
    if (isActive !== undefined) query.isActive = isActive === 'true';
    else query.isActive = true;

    const users = await User.find(query).populate('house').sort({ lastName: 1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

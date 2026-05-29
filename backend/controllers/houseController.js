const House = require('../models/House');
const User = require('../models/User');
const Game = require('../models/Game');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all houses
// @route   GET /api/houses
// @access  Public
exports.getHouses = async (req, res, next) => {
  try {
    const houses = await House.find({ isActive: true }).sort({ points: -1 });

    res.status(200).json({
      success: true,
      count: houses.length,
      data: houses
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single house
// @route   GET /api/houses/:id
// @access  Public
exports.getHouse = async (req, res, next) => {
  try {
    const house = await House.findById(req.params.id);

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Get house members
    const members = await User.find({ house: req.params.id, isActive: true });

    res.status(200).json({
      success: true,
      data: {
        ...house.toObject(),
        members
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create house
// @route   POST /api/houses
// @access  Private/Admin
exports.createHouse = async (req, res, next) => {
  try {
    const house = await House.create(req.body);

    res.status(201).json({
      success: true,
      data: house
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update house
// @route   PUT /api/houses/:id
// @access  Private/Admin
exports.updateHouse = async (req, res, next) => {
  try {
    const house = await House.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    res.status(200).json({
      success: true,
      data: house
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get house managed by current houseMeister
// @route   GET /api/houses/me
// @access  Private/HouseMeister
exports.getMyHouse = async (req, res, next) => {
  try {
    const house = await House.findOne({ houseMeister: req.user._id }).populate('houseMeister', 'firstName lastName email');

    if (!house) {
      return next(new ErrorResponse('No house assigned to you', 404));
    }

    res.status(200).json({
      success: true,
      data: house
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete house
// @route   DELETE /api/houses/:id
// @access  Private/Admin
exports.deleteHouse = async (req, res, next) => {
  try {
    const house = await House.findById(req.params.id);

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Soft delete - set isActive to false
    house.isActive = false;
    await house.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get house rankings
// @route   GET /api/houses/rankings
// @access  Public
exports.getHouseRankings = async (req, res, next) => {
  try {
    const houses = await House.find({ isActive: true }).sort({ points: -1 });

    // Add member count to each house
    const housesWithCounts = await Promise.all(
      houses.map(async (house) => {
        const memberCount = await User.countDocuments({ 
          house: house._id, 
          isActive: true 
        });
        return {
          ...house.toObject(),
          memberCount
        };
      })
    );

    res.status(200).json({
      success: true,
      data: housesWithCounts
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add points to house
// @route   PUT /api/houses/:id/points
// @access  Private/Admin or HouseMeister (own house only)
exports.addHousePoints = async (req, res, next) => {
  try {
    const { points, reason } = req.body;

    const house = await House.findById(req.params.id);

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Check houseMeister access
    if (req.user.role === 'houseMeister') {
      if (!house.houseMeister || house.houseMeister.toString() !== req.user._id.toString()) {
        return next(new ErrorResponse('Not authorized to manage this house', 403));
      }
    }

    house.points += points;
    await house.save();

    res.status(200).json({
      success: true,
      data: house,
      message: `Added ${points} points to ${house.name}. Reason: ${reason}`
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update house points (set to specific value)
// @route   PATCH /api/houses/:id/points
// @access  Private/Admin or HouseMeister (own house only)
exports.updateHousePoints = async (req, res, next) => {
  try {
    const { points, reason } = req.body;

    const house = await House.findById(req.params.id);

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Check houseMeister access
    if (req.user.role === 'houseMeister') {
      if (!house.houseMeister || house.houseMeister.toString() !== req.user._id.toString()) {
        return next(new ErrorResponse('Not authorized to manage this house', 403));
      }
    }

    const oldPoints = house.points;
    house.points = points;
    await house.save();

    res.status(200).json({
      success: true,
      data: house,
      message: `Updated ${house.name} points from ${oldPoints} to ${points}. Reason: ${reason}`
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Subtract/Remove points from house
// @route   DELETE /api/houses/:id/points
// @access  Private/Admin or HouseMeister (own house only)
exports.deleteHousePoints = async (req, res, next) => {
  try {
    const { points, reason } = req.body;

    const house = await House.findById(req.params.id);

    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Check houseMeister access
    if (req.user.role === 'houseMeister') {
      if (!house.houseMeister || house.houseMeister.toString() !== req.user._id.toString()) {
        return next(new ErrorResponse('Not authorized to manage this house', 403));
      }
    }

    house.points = Math.max(0, house.points - points);
    await house.save();

    res.status(200).json({
      success: true,
      data: house,
      message: `Removed ${points} points from ${house.name}. Reason: ${reason}`
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Initialize default houses
// @route   POST /api/houses/initialize
// @access  Private/Admin
exports.initializeHouses = async (req, res, next) => {
  try {
    const defaultHouses = [
      { name: 'Azul', displayName: 'HOUSE AZUL', color: 'blue', colorCode: '#3B82F6', description: 'Blue House' },
      { name: 'Vierrdy', displayName: 'HOUSE VIERRDY', color: 'green', colorCode: '#10B981', description: 'Green House' },
      { name: 'Gallio', displayName: 'HOUSE GALLIO', color: 'yellow', colorCode: '#F59E0B', description: 'Yellow House' },
      { name: 'Cahel', displayName: 'HOUSE CAHEL', color: 'orange', colorCode: '#F97316', description: 'Orange House' },
      { name: 'Roxxo', displayName: 'HOUSE ROXXO', color: 'red', colorCode: '#EF4444', description: 'Red House' }
    ];

    // Check if houses already exist
    const existingHouses = await House.countDocuments();
    if (existingHouses > 0) {
      return next(new ErrorResponse('Houses already initialized', 400));
    }

    const houses = await House.insertMany(defaultHouses);

    res.status(201).json({
      success: true,
      count: houses.length,
      data: houses
    });
  } catch (err) {
    next(err);
  }
};

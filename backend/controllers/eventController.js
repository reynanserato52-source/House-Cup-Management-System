const Event = require('../models/Event');
const House = require('../models/House');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
exports.getEvents = async (req, res, next) => {
  try {
    const { type, status, category, upcoming } = req.query;

    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (category) query.category = category;
    if (upcoming === 'true') {
      query.status = { $in: ['upcoming', 'ongoing'] };
      query.date = { $gte: new Date() };
    }

    const events = await Event.find(query)
      .populate('createdBy', 'firstName lastName')
      .populate('winner.house', 'name displayName color colorCode')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('winner.house', 'name displayName color colorCode')
      .populate('winner.participants', 'firstName lastName');

    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }

    // Get attendance records
    const attendance = await Attendance.find({ event: req.params.id })
      .populate('user', 'firstName lastName email')
      .populate('house', 'name displayName color colorCode');

    res.status(200).json({
      success: true,
      data: {
        ...event.toObject(),
        attendance
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private/Admin/HouseMeister
exports.createEvent = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;

    const event = await Event.create(req.body);

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Admin/HouseMeister
exports.updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('createdBy', 'firstName lastName')
      .populate('winner.house', 'name displayName color colorCode');

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }

    await event.deleteOne();

    // Delete related attendance records
    await Attendance.deleteMany({ event: req.params.id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Set event winner
// @route   PUT /api/events/:id/winner
// @access  Private/Admin/HouseMeister
exports.setEventWinner = async (req, res, next) => {
  try {
    const { houseId, participants, description, points } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }

    // Update winner
    event.winner = {
      house: houseId,
      participants,
      description
    };

    // Add points to winning house
    if (points) {
      event.points = points;
      await House.findByIdAndUpdate(houseId, { $inc: { points: points } });
    }

    // Update event status
    event.status = 'completed';
    await event.save();

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Record event attendance
// @route   POST /api/events/:id/attendance
// @access  Private/Admin/HouseMeister
exports.recordAttendance = async (req, res, next) => {
  try {
    const { userIds, status, notes } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return next(new ErrorResponse('Event not found', 404));
    }

    const attendanceRecords = [];

    for (const userId of userIds) {
      const user = await User.findById(userId);
      if (user && user.house) {
        const record = await Attendance.create({
          user: userId,
          house: user.house,
          event: req.params.id,
          type: 'event',
          date: new Date(),
          status,
          notes,
          recordedBy: req.user.id
        });
        attendanceRecords.push(record);
      }
    }

    res.status(201).json({
      success: true,
      count: attendanceRecords.length,
      data: attendanceRecords
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get event attendance summary
// @route   GET /api/events/:id/attendance/summary
// @access  Private
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const attendance = await Attendance.aggregate([
      { $match: { event: require('mongoose').Types.ObjectId(req.params.id) } },
      {
        $group: {
          _id: '$house',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          excused: { $sum: { $cond: [{ $eq: ['$status', 'excused'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'houses',
          localField: '_id',
          foreignField: '_id',
          as: 'house'
        }
      },
      { $unwind: '$house' }
    ]);

    res.status(200).json({
      success: true,
      data: attendance
    });
  } catch (err) {
    next(err);
  }
};

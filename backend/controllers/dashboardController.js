const User = require('../models/User');
const House = require('../models/House');
const Event = require('../models/Event');
const Game = require('../models/Game');
const News = require('../models/News');
const Attendance = require('../models/Attendance');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get dashboard overview
// @route   GET /api/dashboard/overview
// @access  Private
exports.getOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalAdmins,
      totalHouses,
      totalEvents,
      totalGames,
      totalNews
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'admin', isActive: true }),
      House.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Game.countDocuments(),
      News.countDocuments({ isPublished: true })
    ]);

    // Get upcoming events
    const upcomingEvents = await Event.find({
      status: { $in: ['upcoming', 'ongoing'] },
      date: { $gte: new Date() }
    })
      .populate('winner.house', 'name color colorCode')
      .sort({ date: 1 })
      .limit(5);

    // Get upcoming games
    const upcomingGames = await Game.find({
      status: { $in: ['upcoming', 'ongoing'] },
      date: { $gte: new Date() }
    })
      .populate('teams.house', 'name color colorCode')
      .sort({ date: 1 })
      .limit(5);

    // Get house rankings
    const houseRankings = await House.find({ isActive: true })
      .sort({ points: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalUsers,
          totalStudents,
          totalAdmins,
          totalHouses,
          totalEvents,
          totalGames,
          totalNews
        },
        upcomingEvents,
        upcomingGames,
        houseRankings
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get house dashboard data
// @route   GET /api/dashboard/house/:houseId
// @access  Private
exports.getHouseDashboard = async (req, res, next) => {
  try {
    const { houseId } = req.params;

    const house = await House.findById(houseId);
    if (!house) {
      return next(new ErrorResponse('House not found', 404));
    }

    // Get house members
    const members = await User.find({ house: houseId, isActive: true });

    // Get house events
    const events = await Event.find({
      'winner.house': houseId
    })
      .populate('createdBy', 'firstName lastName')
      .sort({ date: -1 })
      .limit(10);

    // Get house games
    const games = await Game.find({
      'teams.house': houseId
    })
      .populate('createdBy', 'firstName lastName')
      .sort({ date: -1 })
      .limit(10);

    // Get attendance statistics
    const attendanceStats = await Attendance.aggregate([
      { $match: { house: require('mongoose').Types.ObjectId(houseId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } }
        }
      }
    ]);

    // Get recent news for this house
    const news = await News.find({
      isPublished: true,
      $or: [
        { targetHouse: houseId },
        { targetHouse: null }
      ]
    })
      .populate('publishedBy', 'firstName lastName')
      .sort({ publishDate: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        house: {
          ...house.toObject(),
          members
        },
        events,
        games,
        attendance: attendanceStats[0] || { total: 0, present: 0, absent: 0, late: 0 },
        news
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get attendance overview
// @route   GET /api/dashboard/attendance
// @access  Private/Admin/HouseMeister
exports.getAttendanceOverview = async (req, res, next) => {
  try {
    const { startDate, endDate, house } = req.query;

    const query = {};
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (house) query.house = house;

    const attendanceByHouse = await Attendance.aggregate([
      { $match: query },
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
          as: 'houseInfo'
        }
      },
      { $unwind: '$houseInfo' },
      {
        $project: {
          houseName: '$houseInfo.name',
          displayName: '$houseInfo.displayName',
          color: '$houseInfo.color',
          colorCode: '$houseInfo.colorCode',
          total: 1,
          present: 1,
          absent: 1,
          late: 1,
          excused: 1,
          attendanceRate: {
            $multiply: [
              { $divide: ['$present', { $max: ['$total', 1] }] },
              100
            ]
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: attendanceByHouse
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent activities
// @route   GET /api/dashboard/activities
// @access  Private/Admin
exports.getRecentActivities = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    // Get recent events
    const recentEvents = await Event.find()
      .populate('createdBy', 'firstName lastName')
      .populate('winner.house', 'name displayName color')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // Get recent games
    const recentGames = await Game.find()
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // Get recent news
    const recentNews = await News.find({ isPublished: true })
      .populate('publishedBy', 'firstName lastName')
      .sort({ publishDate: -1 })
      .limit(parseInt(limit));

    // Combine and sort
    const activities = [
      ...recentEvents.map(e => ({
        type: 'event',
        action: e.status === 'completed' ? 'Event Completed' : 'Event Updated',
        data: e,
        date: e.createdAt
      })),
      ...recentGames.map(g => ({
        type: 'game',
        action: g.status === 'completed' ? 'Game Completed' : 'Game Updated',
        data: g,
        date: g.createdAt
      })),
      ...recentNews.map(n => ({
        type: 'news',
        action: 'News Published',
        data: n,
        date: n.publishDate
      }))
    ].sort((a, b) => b.date - a.date).slice(0, parseInt(limit));

    res.status(200).json({
      success: true,
      data: activities
    });
  } catch (err) {
    next(err);
  }
};

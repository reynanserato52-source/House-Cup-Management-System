const Game = require('../models/Game');
const House = require('../models/House');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all games
// @route   GET /api/games
// @access  Public
exports.getGames = async (req, res, next) => {
  try {
    const { type, category, status, upcoming } = req.query;

    const query = {};
    if (type) query.type = type;
    if (category) query.category = category;
    if (status) query.status = status;
    if (upcoming === 'true') {
      query.status = { $in: ['upcoming', 'ongoing'] };
      query.date = { $gte: new Date() };
    }

    const games = await Game.find(query)
      .populate('createdBy', 'firstName lastName')
      .populate('teams.house', 'name displayName color colorCode')
      .populate('matches.team1.house', 'name displayName color colorCode')
      .populate('matches.team2.house', 'name displayName color colorCode')
      .populate('matches.winner', 'name displayName color colorCode')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: games.length,
      data: games
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single game
// @route   GET /api/games/:id
// @access  Public
exports.getGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('teams.house', 'name displayName color colorCode')
      .populate('teams.members', 'firstName lastName')
      .populate('matches.team1.house', 'name displayName color colorCode')
      .populate('matches.team2.house', 'name displayName color colorCode')
      .populate('matches.winner', 'name displayName color colorCode');

    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    res.status(200).json({
      success: true,
      data: game
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create game
// @route   POST /api/games
// @access  Private/Admin/HouseMeister
exports.createGame = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;

    const game = await Game.create(req.body);

    res.status(201).json({
      success: true,
      data: game
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update game
// @route   PUT /api/games/:id
// @access  Private/Admin/HouseMeister
exports.updateGame = async (req, res, next) => {
  try {
    let game = await Game.findById(req.params.id);

    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    game = await Game.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('createdBy', 'firstName lastName')
      .populate('teams.house', 'name displayName color colorCode')
      .populate('matches.winner', 'name displayName color colorCode');

    res.status(200).json({
      success: true,
      data: game
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete game
// @route   DELETE /api/games/:id
// @access  Private/Admin
exports.deleteGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    await game.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add team to game
// @route   POST /api/games/:id/teams
// @access  Private/Admin/HouseMeister
exports.addTeam = async (req, res, next) => {
  try {
    const { houseId, members, name, seed } = req.body;

    const game = await Game.findById(req.params.id);

    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    // Check if house already has a team
    const existingTeam = game.teams.find(
      team => team.house && team.house.toString() === houseId
    );

    if (existingTeam) {
      return next(new ErrorResponse('This house already has a team in this game', 400));
    }

    game.teams.push({
      house: houseId,
      members,
      name,
      seed
    });

    await game.save();

    res.status(201).json({
      success: true,
      data: game
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update match result
// @route   PUT /api/games/:id/matches/:matchId
// @access  Private/Admin/HouseMeister
exports.updateMatchResult = async (req, res, next) => {
  try {
    const { team1Score, team2Score, winnerId, status } = req.body;

    const game = await Game.findById(req.params.id);

    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    const match = game.matches.id(req.params.matchId);

    if (!match) {
      return next(new ErrorResponse('Match not found', 404));
    }

    // Track previous winner to check for changes
    const previousWinner = match.winner;

    // Update match
    if (team1Score !== undefined) match.team1.score = team1Score;
    if (team2Score !== undefined) match.team2.score = team2Score;
    if (winnerId) {
      match.winner = winnerId;
      match.team1.winner = team1Score > team2Score;
      match.team2.winner = team2Score > team1Score;
    }
    if (status) match.status = status;

    // If match is completed and has a winner, add points to winning house
    // Only add points if this is a new winner (prevent duplicate awards)
    if (match.status === 'completed' && match.winner && (!previousWinner || !previousWinner.equals(match.winner))) {
      await House.findByIdAndUpdate(match.winner, { $inc: { points: game.points } });
    }

    await game.save();

    res.status(200).json({
      success: true,
      data: game
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Record game attendance
// @route   POST /api/games/:id/attendance
// @access  Private/Admin/HouseMeister
exports.recordGameAttendance = async (req, res, next) => {
  try {
    const { userIds, status, notes } = req.body;

    const game = await Game.findById(req.params.id);
    if (!game) {
      return next(new ErrorResponse('Game not found', 404));
    }

    const attendanceRecords = [];

    for (const userId of userIds) {
      const user = await User.findById(userId);
      if (user && user.house) {
        const record = await Attendance.create({
          user: userId,
          house: user.house,
          game: req.params.id,
          type: 'game',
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

// @desc    Get game categories
// @route   GET /api/games/categories
// @access  Public
exports.getGameCategories = async (req, res, next) => {
  try {
    const sports = [
      { value: 'basketball', label: 'Basketball' },
      { value: 'volleyball', label: 'Volleyball' },
      { value: 'badminton', label: 'Badminton' },
      { value: 'table_tennis', label: 'Table Tennis' },
      { value: 'sepak_takraw', label: 'Sepak Takraw' },
      { value: 'billiards', label: 'Billiards' }
    ];

    const eGames = [
      { value: 'call_of_duty', label: 'Call of Duty Mobile' },
      { value: 'mobile_legends', label: 'Mobile Legends' }
    ];

    res.status(200).json({
      success: true,
      data: {
        sports,
        eGames
      }
    });
  } catch (err) {
    next(err);
  }
};

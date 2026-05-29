const News = require('../models/News');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all news
// @route   GET /api/news
// @access  Public
exports.getNews = async (req, res, next) => {
  try {
    const { type, priority, targetAudience, house } = req.query;

    const query = { isPublished: true };

    // Check expiry date
    query.$or = [
      { expiryDate: null },
      { expiryDate: { $gte: new Date() } }
    ];

    if (type) query.type = type;
    if (priority) query.priority = priority;
    if (targetAudience) query.targetAudience = { $in: [targetAudience, 'all'] };
    if (house) query.targetHouse = house;

    const news = await News.find(query)
      .populate('publishedBy', 'firstName lastName')
      .populate('targetHouse', 'name displayName color')
      .populate('relatedEvent', 'name date')
      .populate('relatedGame', 'name date')
      .sort({ publishDate: -1 });

    res.status(200).json({
      success: true,
      count: news.length,
      data: news
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single news
// @route   GET /api/news/:id
// @access  Public
exports.getNewsItem = async (req, res, next) => {
  try {
    const news = await News.findById(req.params.id)
      .populate('publishedBy', 'firstName lastName')
      .populate('targetHouse', 'name displayName color')
      .populate('relatedEvent', 'name date')
      .populate('relatedGame', 'name date');

    if (!news) {
      return next(new ErrorResponse('News not found', 404));
    }

    // Check if news is expired
    if (news.expiryDate && new Date() > news.expiryDate) {
      return next(new ErrorResponse('This news has expired', 404));
    }

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create news
// @route   POST /api/news
// @access  Private/Admin
exports.createNews = async (req, res, next) => {
  try {
    req.body.publishedBy = req.user.id;

    const news = await News.create(req.body);

    res.status(201).json({
      success: true,
      data: news
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update news
// @route   PUT /api/news/:id
// @access  Private/Admin
exports.updateNews = async (req, res, next) => {
  try {
    let news = await News.findById(req.params.id);

    if (!news) {
      return next(new ErrorResponse('News not found', 404));
    }

    news = await News.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('publishedBy', 'firstName lastName')
      .populate('targetHouse', 'name displayName color');

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete news
// @route   DELETE /api/news/:id
// @access  Private/Admin
exports.deleteNews = async (req, res, next) => {
  try {
    const news = await News.findById(req.params.id);

    if (!news) {
      return next(new ErrorResponse('News not found', 404));
    }

    await news.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get news for dashboard
// @route   GET /api/news/dashboard
// @access  Private
exports.getDashboardNews = async (req, res, next) => {
  try {
    const query = { isPublished: true };

    // Check expiry date
    query.$or = [
      { expiryDate: null },
      { expiryDate: { $gte: new Date() } }
    ];

    // Filter by user role
    if (req.user.role === 'student') {
      query.targetAudience = { $in: ['all', 'students'] };
    }

    // Filter by house
    if (req.user.house) {
      query.$or = [
        { targetHouse: null },
        { targetHouse: req.user.house }
      ];
    }

    const news = await News.find(query)
      .populate('publishedBy', 'firstName lastName')
      .populate('targetHouse', 'name displayName color')
      .sort({ publishDate: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (err) {
    next(err);
  }
};

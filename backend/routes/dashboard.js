const express = require('express');
const router = express.Router();
const {
  getOverview,
  getHouseDashboard,
  getAttendanceOverview,
  getRecentActivities
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/overview', getOverview);
router.get('/house/:houseId', getHouseDashboard);
router.get('/attendance', authorize('admin'), getAttendanceOverview);
router.get('/activities', authorize('admin'), getRecentActivities);

module.exports = router;

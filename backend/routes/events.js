const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  setEventWinner,
  recordAttendance,
  getAttendanceSummary
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getEvents);
router.get('/:id', getEvent);
router.get('/:id/attendance/summary', protect, getAttendanceSummary);

router.use(protect);

router.post('/', authorize('admin', 'houseMeister'), createEvent);
router.put('/:id', authorize('admin', 'houseMeister'), updateEvent);
router.delete('/', authorize('admin'), deleteEvent);
router.delete('/:id', authorize('admin'), deleteEvent);
router.put('/:id/winner', authorize('admin', 'houseMeister'), setEventWinner);
router.post('/:id/attendance', authorize('admin', 'houseMeister'), recordAttendance);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getGames,
  getGame,
  createGame,
  updateGame,
  deleteGame,
  addTeam,
  updateMatchResult,
  recordGameAttendance,
  getGameCategories
} = require('../controllers/gameController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getGames);
router.get('/categories', getGameCategories);
router.get('/:id', getGame);

router.use(protect);

router.post('/', authorize('admin', 'houseMeister'), createGame);
router.put('/:id', authorize('admin', 'houseMeister'), updateGame);
router.delete('/:id', authorize('admin'), deleteGame);
router.post('/:id/teams', authorize('admin', 'houseMeister'), addTeam);
router.put('/:id/matches/:matchId', authorize('admin', 'houseMeister'), updateMatchResult);
router.post('/:id/attendance', authorize('admin', 'houseMeister'), recordGameAttendance);

module.exports = router;

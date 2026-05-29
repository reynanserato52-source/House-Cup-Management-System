const express = require('express');
const router = express.Router();
const {
  getHouses,
  getHouse,
  createHouse,
  updateHouse,
  deleteHouse,
  getHouseRankings,
  addHousePoints,
  updateHousePoints,
  deleteHousePoints,
  initializeHouses,
  getMyHouse
} = require('../controllers/houseController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getHouses);
router.get('/rankings', getHouseRankings);
router.get('/me', authorize('houseMeister'), getMyHouse);
router.get('/:id', getHouse);
router.post('/', authorize('admin'), createHouse);
router.post('/initialize', authorize('admin'), initializeHouses);

// Points management - admin and houseMeister (but houseMeister only for their own house)
router.put('/:id/points', authorize('admin', 'houseMeister'), addHousePoints);
router.patch('/:id/points', authorize('admin', 'houseMeister'), updateHousePoints);
router.delete('/:id/points', authorize('admin', 'houseMeister'), deleteHousePoints);

router.put('/:id', authorize('admin'), updateHouse);
router.delete('/:id', authorize('admin'), deleteHouse);

module.exports = router;

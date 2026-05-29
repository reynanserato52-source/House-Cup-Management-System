const express = require('express');
const router = express.Router();
const {
  getNews,
  getNewsItem,
  createNews,
  updateNews,
  deleteNews,
  getDashboardNews
} = require('../controllers/newsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getNews);
router.get('/dashboard', protect, getDashboardNews);
router.get('/:id', getNewsItem);

router.use(protect);

router.post('/', authorize('admin', 'houseMeister'), createNews);
router.put('/:id', authorize('admin', 'houseMeister'), updateNews);
router.delete('/:id', authorize('admin'), deleteNews);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getAnalytics, resetAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAnalytics);
router.post('/reset', protect, resetAnalytics);

module.exports = router;

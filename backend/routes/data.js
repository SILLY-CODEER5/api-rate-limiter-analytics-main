const express = require('express');
const router = express.Router();
const { getProtectedData } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');
const { rateLimiter } = require('../middleware/rateLimitMiddleware');

router.get('/', protect, rateLimiter, getProtectedData);

module.exports = router;

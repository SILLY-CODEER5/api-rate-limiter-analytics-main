const express = require('express');
const router = express.Router();
const { getAlgorithm, updateAlgorithm } = require('../controllers/configController');
const { protect } = require('../middleware/authMiddleware');

router.get('/algorithm', protect, getAlgorithm);
router.post('/algorithm', protect, updateAlgorithm);

module.exports = router;

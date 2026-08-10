const rateLimiterService = require('../services/rateLimiterService');

/**
 * @desc    Get current active rate limiting algorithm
 * @route   GET /api/config/algorithm
 * @access  Private
 */
const getAlgorithm = (req, res) => {
  try {
    const algorithm = rateLimiterService.getAlgorithm();
    return res.status(200).json({
      success: true,
      data: {
        algorithm
      }
    });
  } catch (error) {
    console.error('Get algorithm error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving configuration'
    });
  }
};

/**
 * @desc    Switch active rate limiting algorithm
 * @route   POST /api/config/algorithm
 * @access  Private
 */
const updateAlgorithm = (req, res) => {
  try {
    const { algorithm } = req.body;

    if (!algorithm) {
      return res.status(400).json({
        success: false,
        message: 'Please specify an algorithm'
      });
    }

    try {
      const activeAlgo = rateLimiterService.setAlgorithm(algorithm);
      return res.status(200).json({
        success: true,
        message: `Rate limiting algorithm switched to ${activeAlgo} successfully`,
        data: {
          algorithm: activeAlgo
        }
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
  } catch (error) {
    console.error('Update algorithm error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error updating configuration'
    });
  }
};

module.exports = {
  getAlgorithm,
  updateAlgorithm
};

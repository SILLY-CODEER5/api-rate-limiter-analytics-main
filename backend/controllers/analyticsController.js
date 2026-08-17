const analyticsService = require('../services/analyticsService');
const rateLimiterService = require('../services/rateLimiterService');

/**
 * @desc    Get API usage analytics data
 * @route   GET /api/analytics
 * @access  Private
 */
const getAnalytics = (req, res) => {
  try {
    const metrics = analyticsService.getGlobalMetrics();
    const userMetrics = analyticsService.getUserMetrics();
    const timeSeries = analyticsService.getRequestsOverTime();
    const currentAlgorithm = rateLimiterService.getAlgorithm();

    return res.status(200).json({
      success: true,
      data: {
        metrics,
        userMetrics,
        timeSeries,
        currentAlgorithm
      }
    });
  } catch (error) {
    console.error('Analytics controller error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving analytics'
    });
  }
};

/**
 * @desc    Reset all analytics data and rate limits
 * @route   POST /api/analytics/reset
 * @access  Private
 */
const resetAnalytics = async (req, res) => {
  try {
    analyticsService.resetAnalytics();
    await rateLimiterService.resetAllLimits();

    return res.status(200).json({
      success: true,
      message: 'Analytics metrics and rate limiting history cleared'
    });
  } catch (error) {
    console.error('Reset analytics error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error resetting analytics'
    });
  }
};

module.exports = {
  getAnalytics,
  resetAnalytics
};

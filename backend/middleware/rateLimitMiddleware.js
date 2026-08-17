const rateLimiterService = require('../services/rateLimiterService');
const analyticsService = require('../services/analyticsService');

const rateLimiter = async (req, res, next) => {
  // Ensure user is authenticated and attached by protect middleware
  if (!req.user) {
    return res.status(500).json({
      success: false,
      message: 'Rate limiter requires authentication middleware to be loaded first'
    });
  }

  const userId = req.user._id.toString();
  const plan = req.user.plan || 'free';

  try {
    // Check rate limit status
    const limitStatus = await rateLimiterService.checkLimit(userId, plan);
    const planDetails = rateLimiterService.PLAN_LIMITS[plan];
    const limitValue = planDetails ? planDetails.limit : 10;

    // Log the request to analytics service (allowed or blocked)
    analyticsService.logRequest(req.user, limitStatus.allowed);

    // Set HTTP headers for rate limiting
    res.setHeader('X-RateLimit-Limit', limitValue);
    res.setHeader('X-RateLimit-Remaining', limitStatus.remaining);

    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', limitStatus.retryAfter);
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded',
        remainingRequests: 0,
        retryAfter: limitStatus.retryAfter
      });
    }

    next();
  } catch (error) {
    console.error('Rate Limiter Error:', error);
    // Fallback: If Redis fails, allow the request so the API doesn't go down
    next();
  }
};

module.exports = { rateLimiter };

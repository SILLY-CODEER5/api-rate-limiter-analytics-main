// In-memory stores for each rate-limiting algorithm
const fixedWindowMap = new Map();  // Key: userId -> Value: { lastWindowId, count }
const slidingLogMap = new Map();   // Key: userId -> Value: Array of timestamps (ms)
const tokenBucketMap = new Map();  // Key: userId -> Value: { tokens, lastRefilled }

let activeAlgorithm = 'fixed-window'; // Default algorithm

const PLAN_LIMITS = {
  free: { limit: 10, windowMs: 60000 },
  premium: { limit: 100, windowMs: 60000 }
};

/**
 * Fixed Window Counter Algorithm
 */
const fixedWindowCheck = (userId, limit, windowMs) => {
  const now = Date.now();
  const currentWindowId = Math.floor(now / windowMs);

  let userRecord = fixedWindowMap.get(userId);

  // If new window or user doesn't exist, reset count
  if (!userRecord || userRecord.lastWindowId !== currentWindowId) {
    userRecord = { lastWindowId: currentWindowId, count: 0 };
  }

  userRecord.count += 1;
  fixedWindowMap.set(userId, userRecord);

  const nextWindowTime = (currentWindowId + 1) * windowMs;
  const retryAfter = Math.ceil((nextWindowTime - now) / 1000);

  if (userRecord.count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.max(1, retryAfter)
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - userRecord.count),
    retryAfter: 0
  };
};

/**
 * Sliding Window Log Algorithm
 */
const slidingLogCheck = (userId, limit, windowMs) => {
  const now = Date.now();
  
  if (!slidingLogMap.has(userId)) {
    slidingLogMap.set(userId, []);
  }

  let log = slidingLogMap.get(userId);

  // Clean log of timestamps older than 1 minute (windowMs)
  const windowBoundary = now - windowMs;
  log = log.filter(timestamp => timestamp > windowBoundary);

  if (log.length < limit) {
    log.push(now);
    slidingLogMap.set(userId, log);
    return {
      allowed: true,
      remaining: limit - log.length,
      retryAfter: 0
    };
  }

  // Rate limit exceeded
  slidingLogMap.set(userId, log);
  const oldestRequestTime = log[0];
  const nextAvailableTime = oldestRequestTime + windowMs;
  const retryAfter = Math.ceil((nextAvailableTime - now) / 1000);

  return {
    allowed: false,
    remaining: 0,
    retryAfter: Math.max(1, retryAfter)
  };
};

/**
 * Token Bucket Algorithm
 */
const tokenBucketCheck = (userId, limit, windowMs) => {
  const now = Date.now();
  const windowSeconds = windowMs / 1000;
  const refillRate = limit / windowSeconds; // tokens per second

  let bucket = tokenBucketMap.get(userId);

  if (!bucket) {
    bucket = { tokens: limit, lastRefilled: now };
  }

  // Refill tokens based on elapsed time
  const elapsedSeconds = (now - bucket.lastRefilled) / 1000;
  const tokensToAdd = elapsedSeconds * refillRate;
  
  bucket.tokens = Math.min(limit, bucket.tokens + tokensToAdd);
  bucket.lastRefilled = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    tokenBucketMap.set(userId, bucket);
    return {
      allowed: true,
      remaining: Math.floor(bucket.tokens),
      retryAfter: 0
    };
  }

  // Bucket is empty, request denied
  tokenBucketMap.set(userId, bucket);
  const tokensNeeded = 1 - bucket.tokens;
  const retryAfter = Math.ceil(tokensNeeded / refillRate);

  return {
    allowed: false,
    remaining: 0,
    retryAfter: Math.max(1, retryAfter)
  };
};

/**
 * Main handler to check if request is allowed based on active algorithm
 */
const checkLimit = (userId, plan = 'free') => {
  const settings = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const limit = settings.limit;
  const windowMs = settings.windowMs;

  switch (activeAlgorithm) {
    case 'sliding-log':
      return slidingLogCheck(userId, limit, windowMs);
    case 'token-bucket':
      return tokenBucketCheck(userId, limit, windowMs);
    case 'fixed-window':
    default:
      return fixedWindowCheck(userId, limit, windowMs);
  }
};

/**
 * Set the currently active rate-limiting algorithm
 */
const setAlgorithm = (algorithm) => {
  const validAlgorithms = ['fixed-window', 'sliding-log', 'token-bucket'];
  if (!validAlgorithms.includes(algorithm)) {
    throw new Error(`Invalid algorithm: ${algorithm}. Must be one of ${validAlgorithms.join(', ')}`);
  }
  activeAlgorithm = algorithm;
  return activeAlgorithm;
};

/**
 * Get active rate limiter algorithm
 */
const getAlgorithm = () => activeAlgorithm;

/**
 * Reset memory state (useful for tests or admin panel)
 */
const resetAllLimits = () => {
  fixedWindowMap.clear();
  slidingLogMap.clear();
  tokenBucketMap.clear();
};

module.exports = {
  checkLimit,
  setAlgorithm,
  getAlgorithm,
  resetAllLimits,
  PLAN_LIMITS
};

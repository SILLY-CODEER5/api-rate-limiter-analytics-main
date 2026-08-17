const { getRedisClient } = require('../config/redis');

let activeAlgorithm = 'fixed-window'; // Default algorithm

const PLAN_LIMITS = {
  free: { limit: 10, windowMs: 60000 },
  premium: { limit: 100, windowMs: 60000 }
};

/**
 * Fixed Window Counter Algorithm using Redis
 */
const fixedWindowCheck = async (userId, limit, windowMs) => {
  const redisClient = await getRedisClient();
  const now = Date.now();
  const currentWindowId = Math.floor(now / windowMs);
  const key = `rl:fw:${userId}:${currentWindowId}`;

  const multi = redisClient.multi();
  multi.incr(key);
  // Set expiry only on first increment
  multi.expire(key, Math.ceil(windowMs / 1000) * 2); // Expiry slightly longer than window
  
  const results = await multi.exec();
  const count = results[0];

  const nextWindowTime = (currentWindowId + 1) * windowMs;
  const retryAfter = Math.ceil((nextWindowTime - now) / 1000);

  if (count > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.max(1, retryAfter)
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - count),
    retryAfter: 0
  };
};

/**
 * Sliding Window Log Algorithm using Redis Sorted Sets
 */
const slidingLogCheck = async (userId, limit, windowMs) => {
  const redisClient = await getRedisClient();
  const now = Date.now();
  const key = `rl:sl:${userId}`;
  const windowBoundary = now - windowMs;

  const multi = redisClient.multi();
  // Remove old requests
  multi.zRemRangeByScore(key, 0, windowBoundary);
  // Add new request
  multi.zAdd(key, [{ score: now, value: `${now}-${Math.random().toString(36).substring(7)}` }]);
  // Count requests in current window
  multi.zCard(key);
  // Update expiry to keep database clean
  multi.expire(key, Math.ceil(windowMs / 1000));
  
  const results = await multi.exec();
  const currentRequestCount = results[2];

  if (currentRequestCount > limit) {
    // If blocked, we should probably remove the request we just added to not punish the user forever,
    // but standard sliding log usually counts dropped requests too. For fairness, we'll remove it.
    await redisClient.zPopMax(key);
    
    // Find oldest request to calculate retry
    const oldestReq = await redisClient.zRange(key, 0, 0, { WITHSCORES: true });
    let retryAfter = Math.ceil(windowMs / 1000);
    if (oldestReq && oldestReq.length > 0) {
      const oldestTime = parseFloat(oldestReq[0].score);
      retryAfter = Math.ceil((oldestTime + windowMs - now) / 1000);
    }
    
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.max(1, retryAfter)
    };
  }

  return {
    allowed: true,
    remaining: limit - currentRequestCount,
    retryAfter: 0
  };
};

/**
 * Token Bucket Algorithm using Redis Lua Script for Atomicity
 */
const tokenBucketCheck = async (userId, limit, windowMs) => {
  const redisClient = await getRedisClient();
  const now = Date.now();
  const windowSeconds = windowMs / 1000;
  const refillRate = limit / windowSeconds; // tokens per second
  const key = `rl:tb:${userId}`;

  const luaScript = `
    local key = KEYS[1]
    local limit = tonumber(ARGV[1])
    local refillRate = tonumber(ARGV[2])
    local now = tonumber(ARGV[3])
    
    local bucket = redis.call('HMGET', key, 'tokens', 'lastRefilled')
    local tokens = tonumber(bucket[1])
    local lastRefilled = tonumber(bucket[2])
    
    if tokens == nil then
      tokens = limit
      lastRefilled = now
    else
      local elapsedSeconds = (now - lastRefilled) / 1000
      local tokensToAdd = elapsedSeconds * refillRate
      tokens = math.min(limit, tokens + tokensToAdd)
      lastRefilled = now
    end
    
    if tokens >= 1 then
      tokens = tokens - 1
      redis.call('HMSET', key, 'tokens', tokens, 'lastRefilled', lastRefilled)
      redis.call('EXPIRE', key, math.ceil(limit / refillRate))
      return { 1, math.floor(tokens), 0 }
    else
      local tokensNeeded = 1 - tokens
      local retryAfter = math.ceil(tokensNeeded / refillRate)
      return { 0, 0, retryAfter }
    end
  `;

  try {
    const result = await redisClient.eval(luaScript, {
      keys: [key],
      arguments: [limit.toString(), refillRate.toString(), now.toString()]
    });

    const allowed = result[0] === 1;
    const remaining = result[1];
    const retryAfter = result[2];

    if (!allowed) {
      return {
        allowed: false,
        remaining: 0,
        retryAfter: Math.max(1, retryAfter)
      };
    }

    return {
      allowed: true,
      remaining: remaining,
      retryAfter: 0
    };
  } catch (err) {
    console.error('Redis Token Bucket Script Error:', err);
    // Fallback to allow if redis script fails
    return { allowed: true, remaining: 0, retryAfter: 0 };
  }
};

/**
 * Main handler to check if request is allowed based on active algorithm
 */
const checkLimit = async (userId, plan = 'free') => {
  const settings = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const limit = settings.limit;
  const windowMs = settings.windowMs;

  switch (activeAlgorithm) {
    case 'sliding-log':
      return await slidingLogCheck(userId, limit, windowMs);
    case 'token-bucket':
      return await tokenBucketCheck(userId, limit, windowMs);
    case 'fixed-window':
    default:
      return await fixedWindowCheck(userId, limit, windowMs);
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
 * Reset Redis state (useful for tests or admin panel)
 */
const resetAllLimits = async () => {
  try {
    const redisClient = await getRedisClient();
    const keys = await redisClient.keys('rl:*');
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (err) {
    console.error('Failed to reset Redis limits', err);
  }
};

module.exports = {
  checkLimit,
  setAlgorithm,
  getAlgorithm,
  resetAllLimits,
  PLAN_LIMITS
};

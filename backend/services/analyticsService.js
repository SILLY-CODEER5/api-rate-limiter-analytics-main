const requestLogs = []; // Array of { timestamp: Date, userId: string, userEmail: string, userName: string, allowed: boolean }

// Global cumulative counters
let totalRequests = 0;
let allowedRequests = 0;
let blockedRequests = 0;

/**
 * Log a request metadata into the analytics engine
 */
const logRequest = (user, allowed) => {
  const now = new Date();
  totalRequests++;
  
  if (allowed) {
    allowedRequests++;
  } else {
    blockedRequests++;
  }

  requestLogs.push({
    timestamp: now,
    userId: user._id.toString(),
    userEmail: user.email,
    userName: user.name,
    allowed
  });

  // Limit memory usage by removing logs older than 1 hour (3600000 ms)
  const oneHourAgo = Date.now() - 3600000;
  while (requestLogs.length > 0 && requestLogs[0].timestamp.getTime() < oneHourAgo) {
    requestLogs.shift();
  }
};

/**
 * Get cumulative and active user metrics
 */
const getGlobalMetrics = () => {
  const fiveMinutesAgo = Date.now() - 300000;
  const activeUsersSet = new Set();

  requestLogs.forEach(log => {
    if (log.timestamp.getTime() >= fiveMinutesAgo) {
      activeUsersSet.add(log.userId);
    }
  });

  return {
    totalRequests,
    allowedRequests,
    blockedRequests,
    activeUsers: activeUsersSet.size
  };
};

/**
 * Aggregate request statistics per user
 */
const getUserMetrics = () => {
  const userMap = {};

  requestLogs.forEach(log => {
    const key = log.userId;
    if (!userMap[key]) {
      userMap[key] = {
        userId: key,
        name: log.userName,
        email: log.userEmail,
        allowed: 0,
        blocked: 0,
        total: 0
      };
    }
    userMap[key].total++;
    if (log.allowed) {
      userMap[key].allowed++;
    } else {
      userMap[key].blocked++;
    }
  });

  return Object.values(userMap);
};

/**
 * Generate 10-second interval buckets over the last 5 minutes for charting
 */
const getRequestsOverTime = () => {
  const now = Date.now();
  const bucketSizeMs = 10000; // 10-second intervals
  const numBuckets = 30; // 30 intervals = 5 minutes
  const buckets = [];

  // Create empty buckets for the last 5 minutes
  for (let i = numBuckets - 1; i >= 0; i--) {
    const bucketTime = new Date(now - i * bucketSizeMs);
    const label = bucketTime.toTimeString().split(' ')[0]; // format: HH:MM:SS
    buckets.push({
      time: label,
      timestamp: bucketTime.getTime(),
      allowed: 0,
      blocked: 0,
      total: 0
    });
  }

  // Populate buckets with log data
  requestLogs.forEach(log => {
    const logMs = log.timestamp.getTime();
    // Find correct bucket for log timestamp
    for (let i = 0; i < numBuckets; i++) {
      const bucketStart = buckets[i].timestamp;
      const bucketEnd = bucketStart + bucketSizeMs;
      
      if (logMs >= bucketStart && logMs < bucketEnd) {
        buckets[i].total++;
        if (log.allowed) {
          buckets[i].allowed++;
        } else {
          buckets[i].blocked++;
        }
        break; // Found bucket, move to next log
      }
    }
  });

  return buckets.map(b => ({
    time: b.time,
    allowed: b.allowed,
    blocked: b.blocked,
    total: b.total
  }));
};

/**
 * Clear analytics state (resets stats)
 */
const resetAnalytics = () => {
  requestLogs.length = 0;
  totalRequests = 0;
  allowedRequests = 0;
  blockedRequests = 0;
};

module.exports = {
  logRequest,
  getGlobalMetrics,
  getUserMetrics,
  getRequestsOverTime,
  resetAnalytics
};

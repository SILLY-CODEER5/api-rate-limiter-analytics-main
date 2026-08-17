const redis = require('redis');

const connectRedis = async () => {
  const redisClient = redis.createClient({
    url: process.env.REDIS_URL || process.env.REDIS_URI || 'redis://localhost:6379',
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 3) {
          return new Error('Redis connection timeout'); // Fails after 3 retries instead of hanging forever
        }
        return Math.min(retries * 100, 1000);
      }
    }
  });

  redisClient.on('error', (err) => console.log('Redis Client Error', err));

  await redisClient.connect();
  console.log('Redis Connected');

  return redisClient;
};

// Create a singleton instance
let clientInstance = null;

const getRedisClient = async () => {
  if (!clientInstance) {
    clientInstance = await connectRedis();
  }
  return clientInstance;
};

module.exports = { getRedisClient };
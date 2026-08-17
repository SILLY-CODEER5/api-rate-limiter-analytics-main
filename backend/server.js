const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { getRedisClient } = require('./config/redis');

// Load environment variables
dotenv.config();

// Connect to MongoDB database
connectDB();

// Connect to Redis
getRedisClient().catch(err => {
  console.error('Failed to initialize Redis on startup:', err);
});

const app = express();

// Standard Middlewares
app.use(cors());
app.use(express.json());

// Mount API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/config', require('./routes/config'));
app.use('/api/data', require('./routes/data'));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Rate Limiter Analytics Platform Server running successfully'
  });
});

// Fallback Route for non-existent endpoints
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found - ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled error stack:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Graceful shutdown handling
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
    });
  });
}

module.exports = app;

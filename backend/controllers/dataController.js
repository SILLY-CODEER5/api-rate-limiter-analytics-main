/**
 * @desc    Get sample protected system data
 * @route   GET /api/data
 * @access  Private (and rate-limited)
 */
const getProtectedData = (req, res) => {
  try {
    // Generate some structured dummy data that looks realistic
    const mockTelemetry = {
      timestamp: new Date().toISOString(),
      systemStatus: 'operational',
      cpuUsage: `${(Math.random() * 15 + 5).toFixed(1)}%`,
      memoryUsage: `${(Math.random() * 20 + 40).toFixed(1)}%`,
      activeConnections: Math.floor(Math.random() * 50 + 120),
      developerTip: 'Remember to set appropriate rate limits on write operations to prevent DB lock contention!'
    };

    return res.status(200).json({
      success: true,
      message: 'Secure system telemetry fetched successfully',
      data: mockTelemetry
    });
  } catch (error) {
    console.error('Data controller error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving data'
    });
  }
};

module.exports = {
  getProtectedData
};

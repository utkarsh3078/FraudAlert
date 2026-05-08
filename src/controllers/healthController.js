const mongoose = require('mongoose');

const getHealthStatus = (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: 'FraudAlert service is healthy',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: isDatabaseConnected ? 'connected' : 'disconnected'
    }
  });
};

module.exports = {
  getHealthStatus
};

const analyticsService = require('../services/analytics.service');

const getOverview = async (req, res, next) => {
  try {
    const overview = await analyticsService.getOverview();

    res.status(200).json({
      success: true,
      message: 'Analytics overview fetched successfully',
      data: overview
    });
  } catch (error) {
    next(error);
  }
};

const getTrends = async (req, res, next) => {
  try {
    const trends = await analyticsService.getTrends();

    res.status(200).json({
      success: true,
      message: 'Analytics trends fetched successfully',
      data: trends
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getTrends
};

const detectionService = require('../services/detection.service');

const detectFraud = async (req, res, next) => {
  try {
    const result = await detectionService.analyzeContent(req.body);

    res.status(200).json({
      success: true,
      message: 'Detection completed successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

const getDetectionStatus = async (req, res, next) => {
  try {
    const result = await detectionService.getDetectionStatus(req.body);

    res.status(200).json({
      success: true,
      message: 'Detection status fetched successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  detectFraud,
  getDetectionStatus
};

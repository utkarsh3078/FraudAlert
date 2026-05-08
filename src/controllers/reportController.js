const reportService = require('../services/report.service');

const createReport = async (req, res, next) => {
  try {
    const report = await reportService.createReport(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: report
    });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const reports = await reportService.getReports();

    res.status(200).json({
      success: true,
      message: 'Reports fetched successfully',
      data: reports
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getReports
};

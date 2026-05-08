const Report = require('../models/Report');
const AppError = require('../utils/AppError');

const createReport = async ({ type, content, riskScore }, userId) => {
  if (!type || !content || typeof riskScore === 'undefined') {
    throw new AppError('Type, content, and riskScore are required', 400);
  }

  const normalizedRiskScore = Number(riskScore);

  if (Number.isNaN(normalizedRiskScore) || normalizedRiskScore < 0 || normalizedRiskScore > 100) {
    throw new AppError('riskScore must be a number between 0 and 100', 400);
  }

  const report = await Report.create({
    type,
    content,
    riskScore: normalizedRiskScore,
    userId
  });

  return report;
};

const getReports = async () =>
  Report.find()
    .populate('userId', 'name email role')
    .sort({ createdAt: -1 });

module.exports = {
  createReport,
  getReports
};

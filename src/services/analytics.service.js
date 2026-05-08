const Report = require('../models/Report');
const { suspiciousKeywords } = require('./detection.service');

const buildKeywordProjectStage = () => {
  const projectStage = {};

  suspiciousKeywords.forEach((keyword) => {
    projectStage[keyword] = {
      $cond: [
        {
          $regexMatch: {
            input: { $toLower: '$content' },
            regex: keyword
          }
        },
        1,
        0
      ]
    };
  });

  return projectStage;
};

const getOverview = async () => {
  const [totals] = await Report.aggregate([
    {
      $facet: {
        totalScans: [{ $count: 'count' }],
        highRiskCount: [
          {
            $match: {
              riskScore: { $gte: 70 }
            }
          },
          { $count: 'count' }
        ],
        keywordStats: [
          {
            $project: buildKeywordProjectStage()
          },
          {
            $project: {
              keywordCounts: {
                $objectToArray: '$$ROOT'
              }
            }
          },
          { $unwind: '$keywordCounts' },
          {
            $group: {
              _id: '$keywordCounts.k',
              count: { $sum: '$keywordCounts.v' }
            }
          },
          {
            $match: {
              count: { $gt: 0 }
            }
          },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 0,
              keyword: '$_id',
              count: 1
            }
          }
        ]
      }
    },
    {
      $project: {
        totalScans: {
          $ifNull: [{ $arrayElemAt: ['$totalScans.count', 0] }, 0]
        },
        highRiskCount: {
          $ifNull: [{ $arrayElemAt: ['$highRiskCount.count', 0] }, 0]
        },
        mostCommonKeywords: '$keywordStats'
      }
    }
  ]);

  return totals || {
    totalScans: 0,
    highRiskCount: 0,
    mostCommonKeywords: []
  };
};

const getTrends = async () => {
  const dailyDetectionStats = await Report.aggregate([
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt'
          }
        },
        totalScans: { $sum: 1 },
        highRiskCount: {
          $sum: {
            $cond: [{ $gte: ['$riskScore', 70] }, 1, 0]
          }
        },
        averageRiskScore: { $avg: '$riskScore' }
      }
    },
    {
      $sort: {
        _id: 1
      }
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        totalScans: 1,
        highRiskCount: 1,
        averageRiskScore: { $round: ['$averageRiskScore', 2] }
      }
    }
  ]);

  return {
    dailyDetectionStats
  };
};

module.exports = {
  getOverview,
  getTrends
};

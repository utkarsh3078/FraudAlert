const AppError = require('../utils/AppError');
const reputationService = require('./reputation.service');

const keywordWeights = {
  urgent: 12,
  win: 10,
  free: 8,
  otp: 18,
  bank: 14,
  lottery: 16
};

const suspiciousKeywords = Object.keys(keywordWeights);

const urgencyPatterns = [
  { regex: /\bact now\b/i, score: 10, reason: 'Contains urgent call-to-action phrasing' },
  { regex: /\bimmediately\b/i, score: 8, reason: 'Contains immediate-response phrasing' },
  { regex: /\blimited time\b/i, score: 9, reason: 'Contains limited-time pressure language' },
  { regex: /\bverify now\b/i, score: 11, reason: 'Contains urgent verification language' }
];

const moneyRequestPatterns = [
  { regex: /\bsend money\b/i, score: 15, reason: 'Requests direct money transfer' },
  { regex: /\bpay now\b/i, score: 14, reason: 'Requests immediate payment' },
  { regex: /\btransfer funds\b/i, score: 16, reason: 'Requests fund transfer' },
  { regex: /\bdeposit\b/i, score: 8, reason: 'Mentions a deposit request' }
];

const shortLinkDomains = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'rb.gy',
  'ow.ly',
  'is.gd',
  'buff.ly'
];

const normalizeText = (value) => (typeof value === 'string' ? value.trim() : '');

const extractUrls = (text) => {
  const matches = text.match(/https?:\/\/[^\s]+/gi);
  return matches || [];
};

const clampScore = (score) => Math.max(0, Math.min(100, Math.round(score)));

const scoreKeywords = (text) => {
  const lowerText = text.toLowerCase();
  let score = 0;
  const reasons = [];

  Object.entries(keywordWeights).forEach(([keyword, weight]) => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);

    if (matches) {
      score += Math.min(matches.length * weight, weight * 2);
      reasons.push(`Contains suspicious keyword "${keyword}"`);
    }
  });

  return { score, reasons };
};

const scorePatterns = (text) => {
  let score = 0;
  const reasons = [];

  [...urgencyPatterns, ...moneyRequestPatterns].forEach((pattern) => {
    if (pattern.regex.test(text)) {
      score += pattern.score;
      reasons.push(pattern.reason);
    }
  });

  return { score, reasons };
};

const scoreUrls = (text) => {
  const urls = extractUrls(text);
  let score = 0;
  const reasons = [];

  urls.forEach((urlString) => {
    try {
      const url = new URL(urlString);
      const hostname = url.hostname.toLowerCase();

      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
        score += 20;
        reasons.push(`Uses an IP-based URL: ${urlString}`);
      }

      if (shortLinkDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
        score += 15;
        reasons.push(`Uses a shortened URL: ${urlString}`);
      }

      const digitCount = (urlString.match(/\d/g) || []).length;
      if (digitCount >= 8) {
        score += 10;
        reasons.push(`URL contains an unusual number of digits: ${urlString}`);
      }
    } catch (error) {
      score += 5;
      reasons.push(`Contains a malformed URL: ${urlString}`);
    }
  });

  return { score, reasons };
};

const getRiskLevel = (riskScore) => {
  if (riskScore >= 70) {
    return 'High';
  }

  if (riskScore >= 40) {
    return 'Medium';
  }

  return 'Low';
};

const getApiSourceResult = async (urls) => {
  if (!urls.length) {
    return {
      source: 'not_applicable',
      status: 'skipped',
      riskScore: null,
      cached: false,
      usedInScoring: false,
      fallback: true,
      reason: 'No URLs found in the submitted text'
    };
  }

  const results = await Promise.all(urls.map((url) => reputationService.checkUrlReputation(url)));

  const successfulResults = results.filter(
    (result) => result && result.usedInScoring && typeof result.riskScore === 'number'
  );

  if (!successfulResults.length) {
    return {
      ...results[0],
      checkedUrls: urls.length
    };
  }

  const highestRiskResult = successfulResults.reduce((currentHighest, currentResult) =>
    currentResult.riskScore > currentHighest.riskScore ? currentResult : currentHighest
  );

  return {
    ...highestRiskResult,
    checkedUrls: urls.length
  };
};

const buildDetectionPayload = (keywordAnalysis, patternAnalysis, urlAnalysis, apiSourceResult) => {
  const totalScore = keywordAnalysis.score + patternAnalysis.score + urlAnalysis.score;
  const localRiskScore = clampScore(totalScore);
  const riskScore = apiSourceResult.usedInScoring
    ? clampScore(localRiskScore * 0.7 + apiSourceResult.riskScore * 0.3)
    : localRiskScore;
  const reasons = [...keywordAnalysis.reasons, ...patternAnalysis.reasons, ...urlAnalysis.reasons];

  if (apiSourceResult.pending) {
    reasons.push('External URL reputation analysis is still in progress');
  }

  if (apiSourceResult.usedInScoring && apiSourceResult.riskScore >= 60) {
    reasons.push(`External URL reputation service flagged ${apiSourceResult.url} as suspicious`);
  }

  if (apiSourceResult.fallback && apiSourceResult.reason) {
    reasons.push(`URL reputation fallback used: ${apiSourceResult.reason}`);
  }

  return {
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    reasons,
    apiSourceResult
  };
};

const analyzeContent = async ({ text }) => {
  const normalizedText = normalizeText(text);

  if (!normalizedText) {
    throw new AppError('Text is required for fraud detection', 400);
  }

  const urls = extractUrls(normalizedText);
  const keywordAnalysis = scoreKeywords(normalizedText);
  const patternAnalysis = scorePatterns(normalizedText);
  const urlAnalysis = scoreUrls(normalizedText);
  const apiSourceResult = await getApiSourceResult(urls);
  return buildDetectionPayload(keywordAnalysis, patternAnalysis, urlAnalysis, apiSourceResult);
};

const getDetectionStatus = async ({ text, analysisId }) => {
  const normalizedText = normalizeText(text);

  if (!normalizedText || !analysisId) {
    throw new AppError('Text and analysisId are required to check detection status', 400);
  }

  const keywordAnalysis = scoreKeywords(normalizedText);
  const patternAnalysis = scorePatterns(normalizedText);
  const urlAnalysis = scoreUrls(normalizedText);
  const apiSourceResult = await reputationService.getVirusTotalReputationStatus(analysisId);

  return buildDetectionPayload(keywordAnalysis, patternAnalysis, urlAnalysis, apiSourceResult);
};

module.exports = {
  analyzeContent,
  getDetectionStatus,
  suspiciousKeywords
};

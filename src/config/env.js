const dotenv = require('dotenv');

dotenv.config();

const parseCorsOrigins = (value) => {
  if (!value) {
    return ['http://localhost:5173'];
  }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fraudalert',
  dbMaxRetries: Number(process.env.DB_MAX_RETRIES) || 5,
  dbRetryDelayMs: Number(process.env.DB_RETRY_DELAY_MS) || 5000,
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  jwtSecret: process.env.JWT_SECRET || 'change_this_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  urlReputationApiUrl: process.env.URL_REPUTATION_API_URL || '',
  urlReputationApiKey: process.env.URL_REPUTATION_API_KEY || '',
  urlReputationProvider: (process.env.URL_REPUTATION_PROVIDER || 'generic').toLowerCase(),
  urlReputationApiMethod: (process.env.URL_REPUTATION_API_METHOD || 'POST').toUpperCase(),
  urlReputationApiKeyHeader: process.env.URL_REPUTATION_API_KEY_HEADER || 'x-api-key',
  urlReputationApiKeyPrefix: process.env.URL_REPUTATION_API_KEY_PREFIX || '',
  urlReputationApiUrlParam: process.env.URL_REPUTATION_API_URL_PARAM || 'url',
  urlReputationApiUseQuery: process.env.URL_REPUTATION_API_USE_QUERY === 'true',
  urlReputationApiTimeoutMs: Number(process.env.URL_REPUTATION_API_TIMEOUT_MS) || 3000,
  urlReputationCacheTtlMs: Number(process.env.URL_REPUTATION_CACHE_TTL_MS) || 300000,
  vtAnalysisPollAttempts: Number(process.env.VT_ANALYSIS_POLL_ATTEMPTS) || 10,
  vtAnalysisPollIntervalMs: Number(process.env.VT_ANALYSIS_POLL_INTERVAL_MS) || 1500
};

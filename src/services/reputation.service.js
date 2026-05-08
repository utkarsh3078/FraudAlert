const config = require('../config/env');

const reputationCache = new Map();
const virusTotalAnalysisCache = new Map();

const getCachedResult = (url) => {
  const cachedEntry = reputationCache.get(url);

  if (!cachedEntry) {
    return null;
  }

  if (cachedEntry.expiresAt <= Date.now()) {
    reputationCache.delete(url);
    return null;
  }

  return {
    ...cachedEntry.value,
    cached: true
  };
};

const setCachedResult = (url, value) => {
  reputationCache.set(url, {
    value,
    expiresAt: Date.now() + config.urlReputationCacheTtlMs
  });
};

const setVirusTotalAnalysisCache = (analysisId, url) => {
  virusTotalAnalysisCache.set(analysisId, {
    url,
    expiresAt: Date.now() + config.urlReputationCacheTtlMs
  });
};

const getVirusTotalAnalysisCache = (analysisId) => {
  const cachedEntry = virusTotalAnalysisCache.get(analysisId);

  if (!cachedEntry) {
    return null;
  }

  if (cachedEntry.expiresAt <= Date.now()) {
    virusTotalAnalysisCache.delete(analysisId);
    return null;
  }

  return cachedEntry.url;
};

const clampScore = (score) => {
  const normalized = Number(score);

  if (Number.isNaN(normalized)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(normalized)));
};

const extractRiskScore = (payload) => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  if (typeof payload.riskScore !== 'undefined') {
    return clampScore(payload.riskScore);
  }

  if (typeof payload.score !== 'undefined') {
    return clampScore(payload.score);
  }

  if (payload.data && typeof payload.data === 'object') {
    return extractRiskScore(payload.data);
  }

  if (payload.result && typeof payload.result === 'object') {
    return extractRiskScore(payload.result);
  }

  return null;
};

const buildFallbackResult = (url, reason, details = {}) => ({
  url,
  source: 'fallback',
  status: 'unavailable',
  riskScore: null,
  cached: false,
  usedInScoring: false,
  fallback: true,
  reason,
  ...details
});

const buildAuthHeaders = () => {
  if (!config.urlReputationApiKey) {
    return {};
  }

  const headerValue = `${config.urlReputationApiKeyPrefix}${config.urlReputationApiKey}`.trim();

  return {
    [config.urlReputationApiKeyHeader]: headerValue
  };
};

const buildRequestTarget = (url) => {
  if (!config.urlReputationApiUseQuery) {
    return config.urlReputationApiUrl;
  }

  const requestUrl = new URL(config.urlReputationApiUrl);
  requestUrl.searchParams.set(config.urlReputationApiUrlParam, url);
  return requestUrl.toString();
};

const buildRequestOptions = (url, signal) => {
  const headers = {
    ...buildAuthHeaders()
  };

  const options = {
    method: config.urlReputationApiMethod,
    headers,
    signal
  };

  if (!config.urlReputationApiUseQuery) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify({ [config.urlReputationApiUrlParam]: url });
  }

  return options;
};

const sleep = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const extractVirusTotalAnalysisId = (payload) => payload?.data?.id || payload?.id || null;

const calculateVirusTotalRiskScore = (stats = {}) => {
  const malicious = Number(stats.malicious || 0);
  const suspicious = Number(stats.suspicious || 0);
  const harmless = Number(stats.harmless || 0);
  const undetected = Number(stats.undetected || 0);
  const timeout = Number(stats.timeout || 0);
  const failure = Number(stats.failure || 0);
  const totalEngines = malicious + suspicious + harmless + undetected + timeout + failure;

  if (!totalEngines) {
    return 0;
  }

  const weightedDetections = malicious + suspicious * 0.6;
  return clampScore((weightedDetections / totalEngines) * 100);
};

const fetchVirusTotalAnalysis = async (analysisId, signal) => {
  const analysisUrl = `https://www.virustotal.com/api/v3/analyses/${encodeURIComponent(analysisId)}`;

  const analysisResponse = await fetch(analysisUrl, {
    method: 'GET',
    headers: {
      'x-apikey': config.urlReputationApiKey
    },
    signal
  });

  if (!analysisResponse.ok) {
    const responseText = await analysisResponse.text();

    return {
      ok: false,
      statusCode: analysisResponse.status,
      providerMessage: responseText.slice(0, 300)
    };
  }

  const analysisPayload = await analysisResponse.json();
  const attributes = analysisPayload?.data?.attributes || {};

  return {
    ok: true,
    payload: analysisPayload,
    status: attributes.status || 'unknown',
    stats: attributes.stats || {}
  };
};

const buildVirusTotalCompletedResult = (url, analysisId, analysisPayload, stats) => ({
  url,
  source: 'virustotal',
  status: 'ok',
  riskScore: calculateVirusTotalRiskScore(stats),
  cached: false,
  usedInScoring: true,
  fallback: false,
  pending: false,
  analysisId,
  stats,
  providerResponse: analysisPayload
});

const buildVirusTotalPendingResult = (url, analysisId) => ({
  url,
  source: 'virustotal',
  status: 'pending',
  riskScore: null,
  cached: false,
  usedInScoring: false,
  fallback: false,
  pending: true,
  analysisId,
  pollAfterMs: config.vtAnalysisPollIntervalMs,
  reason: 'VirusTotal analysis is still running'
});

const checkVirusTotalReputation = async (url, signal) => {
  const submitResponse = await fetch(config.urlReputationApiUrl, {
    method: 'POST',
    headers: {
      'x-apikey': config.urlReputationApiKey,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ url }).toString(),
    signal
  });

  if (!submitResponse.ok) {
    const responseText = await submitResponse.text();

    return buildFallbackResult(url, `VirusTotal submission failed with status ${submitResponse.status}`, {
      statusCode: submitResponse.status,
      providerMessage: responseText.slice(0, 300)
    });
  }

  const submitPayload = await submitResponse.json();
  const analysisId = extractVirusTotalAnalysisId(submitPayload);

  if (!analysisId) {
    return buildFallbackResult(url, 'VirusTotal response did not include an analysis id');
  }

  setVirusTotalAnalysisCache(analysisId, url);
  let attempts = 0;

  while (attempts < config.vtAnalysisPollAttempts) {
    attempts += 1;

    const analysisResponse = await fetchVirusTotalAnalysis(analysisId, signal);

    if (!analysisResponse.ok) {
      return buildFallbackResult(url, `VirusTotal analysis lookup failed with status ${analysisResponse.status}`, {
        statusCode: analysisResponse.statusCode,
        providerMessage: analysisResponse.providerMessage
      });
    }

    if (analysisResponse.status === 'completed') {
      return buildVirusTotalCompletedResult(
        url,
        analysisId,
        analysisResponse.payload,
        analysisResponse.stats
      );
    }

    if (attempts < config.vtAnalysisPollAttempts) {
      await sleep(config.vtAnalysisPollIntervalMs);
    }
  }

  return buildVirusTotalPendingResult(url, analysisId);
};

const getVirusTotalReputationStatus = async (analysisId) => {
  const cachedUrl = getVirusTotalAnalysisCache(analysisId);

  if (!cachedUrl) {
    return buildFallbackResult('', 'VirusTotal analysis could not be found or has expired', {
      analysisId,
      statusCode: 404
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.urlReputationApiTimeoutMs);

  try {
    const analysisResponse = await fetchVirusTotalAnalysis(analysisId, controller.signal);

    if (!analysisResponse.ok) {
      return buildFallbackResult(cachedUrl, `VirusTotal analysis lookup failed with status ${analysisResponse.statusCode}`, {
        analysisId,
        statusCode: analysisResponse.statusCode,
        providerMessage: analysisResponse.providerMessage
      });
    }

    if (analysisResponse.status !== 'completed') {
      return buildVirusTotalPendingResult(cachedUrl, analysisId);
    }

    const completedResult = buildVirusTotalCompletedResult(
      cachedUrl,
      analysisId,
      analysisResponse.payload,
      analysisResponse.stats
    );

    setCachedResult(cachedUrl, completedResult);
    return completedResult;
  } catch (error) {
    if (error.name === 'AbortError') {
      return buildFallbackResult(cachedUrl, 'VirusTotal status request timed out', {
        analysisId,
        timeoutMs: config.urlReputationApiTimeoutMs
      });
    }

    return buildFallbackResult(cachedUrl, 'VirusTotal status request failed', {
      analysisId,
      error: error.message
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

const checkUrlReputation = async (url) => {
  const cachedResult = getCachedResult(url);
  if (cachedResult) {
    return cachedResult;
  }

  if (!config.urlReputationApiUrl) {
    return buildFallbackResult(url, 'URL reputation API is not configured');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.urlReputationApiTimeoutMs);

  try {
    if (config.urlReputationProvider === 'virustotal') {
      const virusTotalResult = await checkVirusTotalReputation(url, controller.signal);

      if (virusTotalResult.status === 'ok') {
        setCachedResult(url, virusTotalResult);
      }

      return virusTotalResult;
    }

    const response = await fetch(buildRequestTarget(url), buildRequestOptions(url, controller.signal));

    if (!response.ok) {
      const responseText = await response.text();

      return buildFallbackResult(url, `Reputation API request failed with status ${response.status}`, {
        statusCode: response.status,
        providerMessage: responseText.slice(0, 300)
      });
    }

    const payload = await response.json();
    const riskScore = extractRiskScore(payload);

    if (riskScore === null) {
      return buildFallbackResult(url, 'Reputation API response did not include a usable score');
    }

    const normalizedResult = {
      url,
      source: 'url-reputation-api',
      status: 'ok',
      riskScore,
      cached: false,
      usedInScoring: true,
      fallback: false,
      providerResponse: payload
    };

    setCachedResult(url, normalizedResult);
    return normalizedResult;
  } catch (error) {
    if (error.name === 'AbortError') {
      return buildFallbackResult(url, 'Reputation API request timed out', {
        timeoutMs: config.urlReputationApiTimeoutMs
      });
    }

    return buildFallbackResult(url, 'Reputation API request failed', {
      error: error.message
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

module.exports = {
  checkUrlReputation,
  getVirusTotalReputationStatus
};

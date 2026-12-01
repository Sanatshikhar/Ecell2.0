import PocketBase from 'pocketbase';

const DEFAULT_DB_URL = 'https://pocketbase.ecellsoa.in';
const DEFAULT_TIMEOUT_MS = 8000;
const CIRCUIT_COOLDOWN_MS = 30000;
const FAILURE_THRESHOLD = 2;

const normalizeUrl = (url) => String(url || '').trim().replace(/\/+$/, '');

const buildEndpointPool = () => {
  const configuredList = String(process.env.REACT_APP_DB_URLS || '')
    .split(',')
    .map(normalizeUrl)
    .filter(Boolean);
  const singleUrl = normalizeUrl(process.env.REACT_APP_DB_URL);
  const combined = [...configuredList, singleUrl || DEFAULT_DB_URL].filter(Boolean);
  return Array.from(new Set(combined));
};

const ENDPOINTS = buildEndpointPool();
const clientsByEndpoint = new Map();
const healthByEndpoint = new Map(
  ENDPOINTS.map((url) => [url, { failures: 0, openUntil: 0, lastErrorAt: 0 }])
);

// Spread concurrent sessions cleanly when multiple endpoints are configured
let rrCursor = ENDPOINTS.length > 1
  ? Math.floor(Math.random() * ENDPOINTS.length)
  : 0;

export const getClientForEndpoint = (endpoint) => {
  const normalized = normalizeUrl(endpoint) || ENDPOINTS[0];
  if (!clientsByEndpoint.has(normalized)) {
    clientsByEndpoint.set(normalized, new PocketBase(normalized));
  }
  return clientsByEndpoint.get(normalized);
};

// Default primary PocketBase instance preserved for full backward compatibility
const pb = getClientForEndpoint(ENDPOINTS[0]);

const isRetryableError = (err) => {
  if (!err) return true;
  if (err.isAbort || err.name === 'AbortError') return true;
  const status = Number(err.status || err.response?.code || 0);
  if (status === 0 || status === 408 || status === 429 || status >= 500) {
    return true;
  }
  return false;
};

const getOrderedHealthyEndpoints = () => {
  const now = Date.now();
  const ordered = [];
  for (let i = 0; i < ENDPOINTS.length; i += 1) {
    ordered.push(ENDPOINTS[(rrCursor + i) % ENDPOINTS.length]);
  }
  rrCursor = (rrCursor + 1) % ENDPOINTS.length;

  const healthy = ordered.filter((url) => {
    const state = healthByEndpoint.get(url);
    return !state || state.openUntil <= now;
  });

  if (healthy.length > 0) return healthy;

  // All circuits open: fall back to oldest-failed node so traffic can recover
  return [...ordered].sort((a, b) => {
    const sa = healthByEndpoint.get(a)?.lastErrorAt || 0;
    const sb = healthByEndpoint.get(b)?.lastErrorAt || 0;
    return sa - sb;
  });
};

const recordSuccess = (endpoint) => {
  healthByEndpoint.set(endpoint, { failures: 0, openUntil: 0, lastErrorAt: 0 });
};

const recordFailure = (endpoint) => {
  const prev = healthByEndpoint.get(endpoint) || { failures: 0, openUntil: 0, lastErrorAt: 0 };
  const failures = prev.failures + 1;
  const now = Date.now();
  healthByEndpoint.set(endpoint, {
    failures,
    lastErrorAt: now,
    openUntil: failures >= FAILURE_THRESHOLD ? now + CIRCUIT_COOLDOWN_MS : prev.openUntil,
  });
};

const waitWithJitter = (attempt) => {
  const base = Math.min(180 * Math.pow(2, attempt), 900);
  const jitter = Math.floor(Math.random() * 140);
  return new Promise((resolve) => setTimeout(resolve, base + jitter));
};

/**
 * Runs an async PocketBase operation across healthy endpoints with per-attempt
 * timeout, circuit breaking, and jittered retry backoff.
 */
export async function executeWithFailover(operation, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, maxRetries = 1 } = options;
  const candidates = getOrderedHealthyEndpoints();
  let lastErr = null;

  for (let pass = 0; pass <= maxRetries; pass += 1) {
    for (const endpoint of candidates) {
      const client = getClientForEndpoint(endpoint);
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

      try {
        const result = await operation(client, {
          endpoint,
          signal: controller ? controller.signal : undefined,
        });
        if (timer) clearTimeout(timer);
        recordSuccess(endpoint);
        return result;
      } catch (err) {
        if (timer) clearTimeout(timer);
        lastErr = err;
        if (!isRetryableError(err)) {
          throw err;
        }
        recordFailure(endpoint);
      }
    }

    if (pass < maxRetries) {
      await waitWithJitter(pass);
    }
  }

  throw lastErr || new Error('All database endpoints unavailable');
}

export const getPoolStatus = () =>
  ENDPOINTS.map((endpoint) => ({
    endpoint,
    ...(healthByEndpoint.get(endpoint) || { failures: 0, openUntil: 0, lastErrorAt: 0 }),
  }));

export default pb;

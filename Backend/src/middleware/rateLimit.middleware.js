/**
 * Custom Sliding Window Rate Limiter
 * 
 * This implementation uses an in-memory Map to track request timestamps per key.
 * Key can be either Company ID (authenticated) or IP address (unauthenticated).
 */

const createSlidingWindowLimiter = (options) => {
  const { windowMs, max, type = 'api' } = options;
  const store = new Map(); // Key: string, Value: number[] (timestamps)

  // Cleanup interval to prevent memory leaks
  setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of store.entries()) {
      const valid = timestamps.filter(t => now - t < windowMs);
      if (valid.length === 0) {
        store.delete(key);
      } else {
        store.set(key, valid);
      }
    }
  }, windowMs);

  return (req, res, next) => {
    // 1. Identify the key: prefer companyId if authenticated, fallback to IP
    const targetId = req.auth?.companyId || req.auth?.companyID || req.ip;
    const key = `${type}:${targetId}`;

    const now = Date.now();
    let timestamps = store.get(key) || [];

    // 2. Remove timestamps outside the current window
    timestamps = timestamps.filter(t => now - t < windowMs);

    // 3. Check if limit exceeded
    if (timestamps.length >= max) {
      console.warn(`[RateLimit] Blocked ${key} - ${timestamps.length} requests in last ${windowMs}ms`);
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later.',
        retryAfter: Math.ceil(((timestamps[0] + windowMs) - now) / 1000)
      });
    }

    // 4. Add current timestamp and allow
    timestamps.push(now);
    store.set(key, timestamps);

    // 5. Set headers for visibility
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', max - timestamps.length);

    next();
  };
};

// Export pre-configured limiters
export const authLimiter = createSlidingWindowLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  type: 'auth'
});

export const apiLimiter = createSlidingWindowLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 200,
  type: 'api'
});

// Default export for backward compatibility if needed (defaults to API)
export default apiLimiter;

const buckets = new Map<string, number[]>();

/**
 * Simple in-memory fixed-window rate limiter. Adequate for a single-container
 * deployment; swap for Redis if the app is ever scaled horizontally.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

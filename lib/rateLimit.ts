export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

interface RateLimiterOptions {
  max: number;
  windowMs: number;
  now?: () => number;
}

interface WindowState {
  count: number;
  windowStart: number;
}

export function createRateLimiter({
  max,
  windowMs,
  now = Date.now,
}: RateLimiterOptions) {
  const windows = new Map<string, WindowState>();

  return {
    check(key: string): RateLimitResult {
      const currentTime = now();
      const existing = windows.get(key);

      if (!existing || currentTime - existing.windowStart >= windowMs) {
        windows.set(key, { count: 1, windowStart: currentTime });
        return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
      }

      if (existing.count < max) {
        existing.count += 1;
        return {
          allowed: true,
          remaining: max - existing.count,
          retryAfterMs: 0,
        };
      }

      return {
        allowed: false,
        remaining: 0,
        retryAfterMs: windowMs - (currentTime - existing.windowStart),
      };
    },
  };
}

export const DEFAULT_RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX ?? 20);
export const DEFAULT_RATE_LIMIT_WINDOW_MS = Number(
  process.env.RATE_LIMIT_WINDOW_MS ?? 60_000,
);

export const reviewRateLimiter = createRateLimiter({
  max: DEFAULT_RATE_LIMIT_MAX,
  windowMs: DEFAULT_RATE_LIMIT_WINDOW_MS,
});

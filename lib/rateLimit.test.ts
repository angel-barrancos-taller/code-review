import { describe, expect, it } from "@jest/globals";
import { createRateLimiter } from "./rateLimit";

describe("createRateLimiter", () => {
  it("allows requests up to the max within the window", () => {
    const limiter = createRateLimiter({ max: 3, windowMs: 1000 });
    expect(limiter.check("ip-a").allowed).toBe(true);
    expect(limiter.check("ip-a").allowed).toBe(true);
    expect(limiter.check("ip-a").allowed).toBe(true);
  });

  it("blocks requests once the max is exceeded within the window", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 1000 });
    limiter.check("ip-b");
    limiter.check("ip-b");
    const result = limiter.check("ip-b");
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it("tracks separate keys independently", () => {
    const limiter = createRateLimiter({ max: 1, windowMs: 1000 });
    expect(limiter.check("ip-c").allowed).toBe(true);
    expect(limiter.check("ip-d").allowed).toBe(true);
    expect(limiter.check("ip-c").allowed).toBe(false);
  });

  it("resets the window after it elapses", () => {
    let now = 0;
    const limiter = createRateLimiter({
      max: 1,
      windowMs: 1000,
      now: () => now,
    });
    expect(limiter.check("ip-e").allowed).toBe(true);
    expect(limiter.check("ip-e").allowed).toBe(false);
    now += 1001;
    expect(limiter.check("ip-e").allowed).toBe(true);
  });

  it("reports decreasing remaining count", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 1000 });
    expect(limiter.check("ip-f").remaining).toBe(1);
    expect(limiter.check("ip-f").remaining).toBe(0);
  });
});

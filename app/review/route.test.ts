import { describe, expect, it, beforeEach } from "@jest/globals";

jest.mock("@/lib/openrouter");
jest.mock("@/lib/rateLimit", () => ({
  reviewRateLimiter: { check: jest.fn() },
}));

import { NextRequest } from "next/server";
import { POST } from "./route";
import {
  reviewCode,
  OpenRouterConfigError,
  OpenRouterUpstreamError,
  OpenRouterParseError,
} from "@/lib/openrouter";
import { reviewRateLimiter } from "@/lib/rateLimit";

const mockedReviewCode = reviewCode as jest.MockedFunction<typeof reviewCode>;
const mockedCheck = reviewRateLimiter.check as jest.MockedFunction<
  typeof reviewRateLimiter.check
>;

const validReview = {
  summary: "Looks good.",
  issues: [],
  suggestions: [],
  metrics: {
    overall_score: 8,
    complexity: "low" as const,
    maintainability: "good" as const,
  },
};

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost/review", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "9.9.9.9",
    },
  });
}

describe("POST /review", () => {
  beforeEach(() => {
    mockedCheck
      .mockReset()
      .mockReturnValue({ allowed: true, remaining: 19, retryAfterMs: 0 });
    mockedReviewCode.mockReset();
  });

  it("returns 200 with the structured review on a valid request", async () => {
    mockedReviewCode.mockResolvedValue(validReview);
    const response = await POST(
      makeRequest({ code: "x = 1", language: "python" }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(validReview);
  });

  it("returns 400 with a helpful message for invalid input", async () => {
    const response = await POST(makeRequest({ code: "", language: "python" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBeDefined();
    expect(mockedReviewCode).not.toHaveBeenCalled();
  });

  it("returns 400 for an unsupported language", async () => {
    const response = await POST(
      makeRequest({ code: "x = 1", language: "cobol" }),
    );
    expect(response.status).toBe(400);
  });

  it("returns 429 when the rate limit is exceeded", async () => {
    mockedCheck.mockReturnValue({
      allowed: false,
      remaining: 0,
      retryAfterMs: 5000,
    });
    const response = await POST(
      makeRequest({ code: "x = 1", language: "python" }),
    );
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("5");
    expect(mockedReviewCode).not.toHaveBeenCalled();
  });

  it("returns 502 when the upstream model call fails", async () => {
    mockedReviewCode.mockRejectedValue(
      new OpenRouterUpstreamError("boom", 500),
    );
    const response = await POST(
      makeRequest({ code: "x = 1", language: "python" }),
    );
    expect(response.status).toBe(502);
  });

  it("returns 502 when the model output cannot be parsed", async () => {
    mockedReviewCode.mockRejectedValue(new OpenRouterParseError("bad json"));
    const response = await POST(
      makeRequest({ code: "x = 1", language: "python" }),
    );
    expect(response.status).toBe(502);
  });

  it("returns 500 when the API key is not configured", async () => {
    mockedReviewCode.mockRejectedValue(
      new OpenRouterConfigError("missing key"),
    );
    const response = await POST(
      makeRequest({ code: "x = 1", language: "python" }),
    );
    expect(response.status).toBe(500);
  });
});

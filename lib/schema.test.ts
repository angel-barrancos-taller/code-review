import { describe, expect, it } from "@jest/globals";
import {
  ReviewRequestSchema,
  ReviewResponseSchema,
  normalizeMetrics,
  SUPPORTED_LANGUAGES,
} from "./schema";

describe("ReviewRequestSchema", () => {
  it("accepts a valid request", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "def add(a, b):\n    return a + b",
      language: "python",
      focus: ["security", "performance"],
    });
    expect(result.success).toBe(true);
  });

  it("accepts a request without focus", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "console.log('hi')",
      language: "javascript",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty code", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "",
      language: "python",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing code", () => {
    const result = ReviewRequestSchema.safeParse({ language: "python" });
    expect(result.success).toBe(false);
  });

  it("rejects unsupported language", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "x = 1",
      language: "cobol",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid focus values", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "x = 1",
      language: "python",
      focus: ["not-a-real-focus"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects code exceeding the max length", () => {
    const result = ReviewRequestSchema.safeParse({
      code: "x".repeat(50_001),
      language: "python",
    });
    expect(result.success).toBe(false);
  });

  it("exposes the supported language list", () => {
    expect(SUPPORTED_LANGUAGES).toContain("python");
    expect(SUPPORTED_LANGUAGES).toContain("javascript");
    expect(SUPPORTED_LANGUAGES.length).toBeGreaterThanOrEqual(2);
  });
});

describe("ReviewResponseSchema", () => {
  const validResponse = {
    summary: "The code is simple and functional.",
    issues: [
      {
        severity: "low",
        category: "style",
        line: 1,
        description: "Function lacks type hints",
        suggestion: "def add(a: int, b: int) -> int:",
      },
    ],
    suggestions: ["Add a docstring"],
    metrics: { overall_score: 7, complexity: "low", maintainability: "good" },
  };

  it("accepts a valid response", () => {
    expect(ReviewResponseSchema.safeParse(validResponse).success).toBe(true);
  });

  it("rejects an invalid severity", () => {
    const bad = {
      ...validResponse,
      issues: [{ ...validResponse.issues[0], severity: "extreme" }],
    };
    expect(ReviewResponseSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an invalid category", () => {
    const bad = {
      ...validResponse,
      issues: [{ ...validResponse.issues[0], category: "typo" }],
    };
    expect(ReviewResponseSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a missing summary", () => {
    const rest: Partial<typeof validResponse> = { ...validResponse };
    delete rest.summary;
    expect(ReviewResponseSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects overall_score outside 1-10", () => {
    const bad = {
      ...validResponse,
      metrics: { ...validResponse.metrics, overall_score: 15 },
    };
    expect(ReviewResponseSchema.safeParse(bad).success).toBe(false);
  });
});

describe("normalizeMetrics", () => {
  it("passes through already-valid metrics", () => {
    expect(
      normalizeMetrics({
        overall_score: 8,
        complexity: "medium",
        maintainability: "fair",
      }),
    ).toEqual({
      overall_score: 8,
      complexity: "medium",
      maintainability: "fair",
    });
  });

  it("lowercases and trims enum values", () => {
    expect(
      normalizeMetrics({
        overall_score: 5,
        complexity: " Medium ",
        maintainability: "Good",
      }),
    ).toEqual({
      overall_score: 5,
      complexity: "medium",
      maintainability: "good",
    });
  });

  it("maps common synonyms", () => {
    expect(
      normalizeMetrics({
        overall_score: 5,
        complexity: "moderate",
        maintainability: "excellent",
      }),
    ).toEqual({
      overall_score: 5,
      complexity: "medium",
      maintainability: "excellent",
    });
  });

  it("falls back to safe defaults for unrecognized values", () => {
    expect(
      normalizeMetrics({
        overall_score: 5,
        complexity: "gibberish",
        maintainability: "gibberish",
      }),
    ).toEqual({
      overall_score: 5,
      complexity: "medium",
      maintainability: "fair",
    });
  });

  it("clamps overall_score into the 1-10 range", () => {
    expect(
      normalizeMetrics({
        overall_score: 0,
        complexity: "low",
        maintainability: "good",
      }).overall_score,
    ).toBe(1);
    expect(
      normalizeMetrics({
        overall_score: 99,
        complexity: "low",
        maintainability: "good",
      }).overall_score,
    ).toBe(10);
  });

  it("rounds non-integer scores", () => {
    expect(
      normalizeMetrics({
        overall_score: 7.6,
        complexity: "low",
        maintainability: "good",
      }).overall_score,
    ).toBe(8);
  });
});

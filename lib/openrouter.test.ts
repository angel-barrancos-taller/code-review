import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  OpenRouterConfigError,
  OpenRouterParseError,
  OpenRouterUpstreamError,
  reviewCode,
} from "./openrouter";

const validRequest = {
  code: "def add(a, b):\n    return a + b",
  language: "python" as const,
};

function mockFetchOnce(content: string, status = 200) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ choices: [{ message: { content } }] }),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const validJsonContent = JSON.stringify({
  summary: "Looks fine.",
  issues: [
    {
      severity: "low",
      category: "style",
      line: 1,
      description: "Missing type hints",
      suggestion: "Add type hints",
    },
  ],
  suggestions: ["Add a docstring"],
  metrics: { overall_score: 7, complexity: "low", maintainability: "good" },
});

describe("reviewCode", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, OPENROUTER_API_KEY: "test-key" };
    delete process.env.OPENROUTER_MODEL;
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it("throws OpenRouterConfigError when the API key is missing", async () => {
    delete process.env.OPENROUTER_API_KEY;
    await expect(reviewCode(validRequest)).rejects.toBeInstanceOf(
      OpenRouterConfigError,
    );
  });

  it("sends a Bearer authorization header", async () => {
    const fetchMock = mockFetchOnce(validJsonContent);
    await reviewCode(validRequest);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer test-key",
    );
  });

  it("omits the model field when OPENROUTER_MODEL is unset", async () => {
    const fetchMock = mockFetchOnce(validJsonContent);
    await reviewCode(validRequest);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.model).toBeUndefined();
  });

  it("includes the model field when OPENROUTER_MODEL is set", async () => {
    process.env.OPENROUTER_MODEL = "some/model";
    const fetchMock = mockFetchOnce(validJsonContent);
    await reviewCode(validRequest);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.model).toBe("some/model");
  });

  it("parses fenced json content from the model", async () => {
    mockFetchOnce("```json\n" + validJsonContent + "\n```");
    const result = await reviewCode(validRequest);
    expect(result.summary).toBe("Looks fine.");
  });

  it("returns a validated, normalized review response", async () => {
    mockFetchOnce(validJsonContent);
    const result = await reviewCode(validRequest);
    expect(result.issues).toHaveLength(1);
    expect(result.metrics).toEqual({
      overall_score: 7,
      complexity: "low",
      maintainability: "good",
    });
  });

  it("normalizes unrecognized metric synonyms before validating", async () => {
    const content = JSON.stringify({
      summary: "ok",
      issues: [],
      suggestions: [],
      metrics: {
        overall_score: 6,
        complexity: "moderate",
        maintainability: "Great",
      },
    });
    mockFetchOnce(content);
    const result = await reviewCode(validRequest);
    expect(result.metrics.complexity).toBe("medium");
    expect(result.metrics.maintainability).toBe("good");
  });

  it("throws OpenRouterUpstreamError on a non-200 response", async () => {
    mockFetchOnce("irrelevant", 500);
    await expect(reviewCode(validRequest)).rejects.toBeInstanceOf(
      OpenRouterUpstreamError,
    );
  });

  it("throws OpenRouterParseError when the model output is not valid JSON", async () => {
    mockFetchOnce("this is not json at all");
    await expect(reviewCode(validRequest)).rejects.toBeInstanceOf(
      OpenRouterParseError,
    );
  });
});

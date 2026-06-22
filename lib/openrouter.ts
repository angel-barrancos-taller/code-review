import { buildReviewMessages } from "./prompt";
import {
  normalizeMetrics,
  ReviewResponseSchema,
  type ReviewRequest,
  type ReviewResponse,
} from "./schema";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export class OpenRouterConfigError extends Error {}
export class OpenRouterUpstreamError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export class OpenRouterParseError extends Error {}

function extractJsonBlock(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1] : raw;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new OpenRouterParseError(
      "Model response did not contain a JSON object",
    );
  }
  return candidate.slice(start, end + 1);
}

export async function reviewCode(
  request: ReviewRequest,
): Promise<ReviewResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new OpenRouterConfigError(
      "OPENROUTER_API_KEY is not configured. Set it in your environment to enable reviews.",
    );
  }

  const model = process.env.OPENROUTER_MODEL;
  const body: Record<string, unknown> = {
    messages: buildReviewMessages(request),
    response_format: { type: "json_object" },
  };
  if (model) {
    body.model = model;
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new OpenRouterUpstreamError(
      `OpenRouter request failed with status ${response.status}`,
      response.status,
    );
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new OpenRouterParseError(
      "Model response did not contain message content",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJsonBlock(content));
  } catch {
    throw new OpenRouterParseError("Model response was not valid JSON");
  }

  const candidate = parsed as Record<string, unknown>;
  if (candidate.metrics && typeof candidate.metrics === "object") {
    candidate.metrics = normalizeMetrics(candidate.metrics as never);
  }

  const result = ReviewResponseSchema.safeParse(candidate);
  if (!result.success) {
    throw new OpenRouterParseError(
      `Model response did not match the expected schema: ${result.error.message}`,
    );
  }

  return result.data;
}

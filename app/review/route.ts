import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ReviewRequestSchema } from "@/lib/schema";
import {
  reviewCode,
  OpenRouterConfigError,
  OpenRouterParseError,
  OpenRouterUpstreamError,
} from "@/lib/openrouter";
import { reviewRateLimiter } from "@/lib/rateLimit";
import { logRequest } from "@/lib/logger";

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  );
}

export async function POST(request: NextRequest) {
  const id = randomUUID();
  const start = Date.now();
  const ip = clientIp(request);

  function respond(
    body: unknown,
    status: number,
    headers?: Record<string, string>,
  ) {
    logRequest({
      id,
      method: "POST",
      path: "/review",
      status,
      ms: Date.now() - start,
      ip,
    });
    return NextResponse.json(body, { status, headers });
  }

  const rateLimit = reviewRateLimiter.check(ip);
  if (!rateLimit.allowed) {
    return respond(
      { error: "Rate limit exceeded. Please slow down and try again shortly." },
      429,
      { "Retry-After": Math.ceil(rateLimit.retryAfterMs / 1000).toString() },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return respond({ error: "Request body must be valid JSON." }, 400);
  }

  const parsed = ReviewRequestSchema.safeParse(json);
  if (!parsed.success) {
    return respond(
      {
        error: "Invalid request.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400,
    );
  }

  try {
    const review = await reviewCode(parsed.data);
    return respond(review, 200);
  } catch (error) {
    if (error instanceof OpenRouterConfigError) {
      return respond({ error: error.message }, 500);
    }
    if (
      error instanceof OpenRouterUpstreamError ||
      error instanceof OpenRouterParseError
    ) {
      return respond({ error: error.message }, 502);
    }
    return respond({ error: "Unexpected error while reviewing code." }, 502);
  }
}

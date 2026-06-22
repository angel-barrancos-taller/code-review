import { z } from "zod";

export const SUPPORTED_LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "go",
  "ruby",
  "csharp",
  "php",
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const FOCUS_AREAS = ["bug", "security", "performance", "style"] as const;
const SEVERITIES = ["critical", "high", "medium", "low"] as const;
const CATEGORIES = ["bug", "security", "performance", "style"] as const;
const COMPLEXITIES = ["low", "medium", "high"] as const;
const MAINTAINABILITIES = ["poor", "fair", "good", "excellent"] as const;

const MAX_CODE_LENGTH = 50_000;

export const ReviewRequestSchema = z.object({
  code: z
    .string({ error: "code is required and must be a string" })
    .trim()
    .min(1, "code must not be empty")
    .max(
      MAX_CODE_LENGTH,
      `code must be ${MAX_CODE_LENGTH} characters or fewer`,
    ),
  language: z.enum(SUPPORTED_LANGUAGES, {
    error: `language must be one of: ${SUPPORTED_LANGUAGES.join(", ")}`,
  }),
  focus: z.array(z.enum(FOCUS_AREAS)).optional(),
});

export type ReviewRequest = z.infer<typeof ReviewRequestSchema>;

const IssueSchema = z.object({
  severity: z.enum(SEVERITIES),
  category: z.enum(CATEGORIES),
  line: z.number().int().min(0),
  description: z.string().min(1),
  suggestion: z.string().min(1),
});

const MetricsSchema = z.object({
  overall_score: z.number().min(1).max(10),
  complexity: z.enum(COMPLEXITIES),
  maintainability: z.enum(MAINTAINABILITIES),
});

export const ReviewResponseSchema = z.object({
  summary: z.string().min(1),
  issues: z.array(IssueSchema),
  suggestions: z.array(z.string().min(1)),
  metrics: MetricsSchema,
});

export type ReviewResponse = z.infer<typeof ReviewResponseSchema>;
export type Issue = z.infer<typeof IssueSchema>;
export type Metrics = z.infer<typeof MetricsSchema>;

const COMPLEXITY_SYNONYMS: Record<string, (typeof COMPLEXITIES)[number]> = {
  low: "low",
  simple: "low",
  medium: "medium",
  moderate: "medium",
  average: "medium",
  high: "high",
  complex: "high",
  severe: "high",
};

const MAINTAINABILITY_SYNONYMS: Record<
  string,
  (typeof MAINTAINABILITIES)[number]
> = {
  poor: "poor",
  bad: "poor",
  low: "poor",
  fair: "fair",
  moderate: "fair",
  ok: "fair",
  okay: "fair",
  good: "good",
  great: "good",
  excellent: "excellent",
  outstanding: "excellent",
};

type RawMetrics = {
  overall_score: unknown;
  complexity: unknown;
  maintainability: unknown;
};

function normalizeEnum<T extends string>(
  value: unknown,
  synonyms: Record<string, T>,
  fallback: T,
): T {
  if (typeof value !== "string") return fallback;
  const key = value.trim().toLowerCase();
  return synonyms[key] ?? fallback;
}

export function normalizeMetrics(raw: RawMetrics): Metrics {
  const numericScore =
    typeof raw.overall_score === "number"
      ? raw.overall_score
      : Number(raw.overall_score);
  const safeScore = Number.isFinite(numericScore) ? numericScore : 5;
  const overall_score = Math.min(10, Math.max(1, Math.round(safeScore)));

  return {
    overall_score,
    complexity: normalizeEnum(raw.complexity, COMPLEXITY_SYNONYMS, "medium"),
    maintainability: normalizeEnum(
      raw.maintainability,
      MAINTAINABILITY_SYNONYMS,
      "fair",
    ),
  };
}

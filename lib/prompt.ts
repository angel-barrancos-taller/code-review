import type { ReviewRequest } from "./schema";

const SYSTEM_PROMPT = `You are an expert code reviewer. Review the given code and respond with ONLY a single JSON object (no markdown fences, no commentary) matching exactly this shape:

{
  "summary": string,
  "issues": [
    {
      "severity": "critical" | "high" | "medium" | "low",
      "category": "bug" | "security" | "performance" | "style",
      "line": number,
      "description": string,
      "suggestion": string
    }
  ],
  "suggestions": string[],
  "metrics": {
    "overall_score": number (1-10),
    "complexity": "low" | "medium" | "high",
    "maintainability": "poor" | "fair" | "good" | "excellent"
  }
}

Use 1-based line numbers referring to the supplied code. Only use the exact severity, category, complexity, and maintainability values listed above. Return strictly valid JSON and nothing else.`;

export function buildReviewMessages({ code, language, focus }: ReviewRequest) {
  const focusInstruction = focus?.length
    ? `Pay particular attention to these focus areas: ${focus.join(", ")}.`
    : "";

  const userPrompt = `Review the following ${language} code. ${focusInstruction}

\`\`\`${language}
${code}
\`\`\``;

  return [
    { role: "system" as const, content: SYSTEM_PROMPT },
    { role: "user" as const, content: userPrompt },
  ];
}

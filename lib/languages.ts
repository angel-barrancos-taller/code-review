import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "./schema";

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  java: "Java",
  go: "Go",
  ruby: "Ruby",
  csharp: "C#",
  php: "PHP",
};

const EXTENSION_TO_LANGUAGE: Record<string, SupportedLanguage> = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  java: "java",
  go: "go",
  rb: "ruby",
  cs: "csharp",
  php: "php",
};

export function inferLanguageFromFilename(
  filename: string,
): SupportedLanguage | undefined {
  const extension = filename.split(".").pop()?.toLowerCase();
  if (!extension) return undefined;
  return EXTENSION_TO_LANGUAGE[extension];
}

export { SUPPORTED_LANGUAGES };

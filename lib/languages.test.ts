import { describe, expect, it } from "@jest/globals";
import { LANGUAGE_LABELS, inferLanguageFromFilename } from "./languages";

describe("inferLanguageFromFilename", () => {
  it("infers python from .py", () => {
    expect(inferLanguageFromFilename("script.py")).toBe("python");
  });

  it("infers javascript from .js and .jsx", () => {
    expect(inferLanguageFromFilename("app.js")).toBe("javascript");
    expect(inferLanguageFromFilename("app.jsx")).toBe("javascript");
  });

  it("infers typescript from .ts and .tsx", () => {
    expect(inferLanguageFromFilename("app.ts")).toBe("typescript");
    expect(inferLanguageFromFilename("app.tsx")).toBe("typescript");
  });

  it("returns undefined for an unrecognized extension", () => {
    expect(inferLanguageFromFilename("notes.txt")).toBeUndefined();
  });
});

describe("LANGUAGE_LABELS", () => {
  it("has a human-readable label for every supported language", () => {
    expect(LANGUAGE_LABELS.python).toBe("Python");
    expect(LANGUAGE_LABELS.javascript).toBe("JavaScript");
  });
});

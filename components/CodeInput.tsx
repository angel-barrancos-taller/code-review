"use client";

import { useId, useState } from "react";
import { SUPPORTED_LANGUAGES, LANGUAGE_LABELS, inferLanguageFromFilename } from "@/lib/languages";
import type { SupportedLanguage } from "@/lib/schema";

const FOCUS_AREAS = ["bug", "security", "performance", "style"] as const;
type FocusArea = (typeof FOCUS_AREAS)[number];

export interface CodeInputSubmission {
  code: string;
  language: SupportedLanguage;
  focus: FocusArea[];
}

interface CodeInputProps {
  onSubmit: (submission: CodeInputSubmission) => void;
  loading: boolean;
}

export default function CodeInput({ onSubmit, loading }: CodeInputProps) {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<SupportedLanguage>("python");
  const [focus, setFocus] = useState<FocusArea[]>([]);
  const codeId = useId();
  const languageId = useId();
  const uploadId = useId();

  function toggleFocus(area: FocusArea) {
    setFocus((current) =>
      current.includes(area) ? current.filter((item) => item !== area) : [...current, area]
    );
  }

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCode(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsText(file);
    const inferred = inferLanguageFromFilename(file.name);
    if (inferred) setLanguage(inferred);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    onSubmit({ code, language, focus });
  }

  return (
    <form onSubmit={handleSubmit} className="neu-raised flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <label htmlFor={codeId} className="text-sm font-semibold">
          Code
        </label>
        <textarea
          id={codeId}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          rows={14}
          placeholder="Paste your code here..."
          className="neu-inset resize-y p-4 font-mono text-sm focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={uploadId} className="text-sm font-semibold">
          Upload a file
        </label>
        <input
          id={uploadId}
          type="file"
          onChange={handleFileUpload}
          className="neu-btn cursor-pointer p-2 text-sm"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <label htmlFor={languageId} className="text-sm font-semibold">
          Language
        </label>
        <select
          id={languageId}
          value={language}
          onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
          className="neu-inset p-2 text-sm focus:outline-none"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {LANGUAGE_LABELS[lang]}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">Focus areas (optional)</legend>
        <div className="flex flex-wrap gap-3">
          {FOCUS_AREAS.map((area) => (
            <label key={area} className="flex items-center gap-2 text-sm capitalize">
              <input
                type="checkbox"
                checked={focus.includes(area)}
                onChange={() => toggleFocus(area)}
              />
              {area}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={loading || !code.trim()}
        className="neu-btn px-6 py-3 text-sm font-semibold disabled:opacity-60"
      >
        {loading ? "Reviewing..." : "Review code"}
      </button>
    </form>
  );
}

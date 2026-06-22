"use client";

import { useState } from "react";
import CodeInput, { type CodeInputSubmission } from "@/components/CodeInput";
import ResultsPanel from "@/components/ResultsPanel";
import type { ReviewResponse } from "@/lib/schema";

export default function Home() {
  const [review, setReview] = useState<ReviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(submission: CodeInputSubmission) {
    setLoading(true);
    setError(null);
    setReview(null);

    try {
      const response = await fetch("/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      const body = await response.json();

      if (!response.ok) {
        setError(body?.error ?? "The review request failed. Please try again.");
        return;
      }

      setReview(body as ReviewResponse);
    } catch {
      setError("Could not reach the review service. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-12 sm:px-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold">AI Code Reviewer</h1>
        <p className="mt-2 text-sm text-foreground/70">
          Paste or upload code and get structured, actionable feedback.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <CodeInput onSubmit={handleSubmit} loading={loading} />
        <ResultsPanel review={review} error={error} loading={loading} />
      </div>
    </main>
  );
}

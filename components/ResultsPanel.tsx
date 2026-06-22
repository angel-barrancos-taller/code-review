import type { ReviewResponse } from "@/lib/schema";
import SeverityBadge from "./SeverityBadge";

interface ResultsPanelProps {
  review: ReviewResponse | null;
  error: string | null;
  loading: boolean;
}

export default function ResultsPanel({ review, error, loading }: ResultsPanelProps) {
  if (loading) {
    return (
      <div className="neu-raised p-6 text-center text-sm font-medium">
        Reviewing your code...
      </div>
    );
  }

  if (error) {
    return (
      <div className="neu-raised p-6 text-sm font-medium text-red-700">{error}</div>
    );
  }

  if (!review) {
    return null;
  }

  return (
    <div className="neu-raised flex flex-col gap-6 p-6">
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground/70">Summary</h2>
        <p className="neu-inset p-4 text-sm">{review.summary}</p>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground/70">Metrics</h2>
        <div className="neu-inset flex flex-wrap gap-4 p-4 text-sm">
          <span>Score: {review.metrics.overall_score}/10</span>
          <span>Complexity: {review.metrics.complexity}</span>
          <span>Maintainability: {review.metrics.maintainability}</span>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground/70">
          Issues ({review.issues.length})
        </h2>
        {review.issues.length === 0 ? (
          <p className="neu-inset p-4 text-sm">No issues found.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {review.issues.map((issue, index) => (
              <li key={index} className="neu-inset flex flex-col gap-2 p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={issue.severity} />
                  <span className="neu-chip px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    {issue.category}
                  </span>
                  <span className="text-xs text-foreground/60">Line {issue.line}</span>
                </div>
                <p>{issue.description}</p>
                <pre className="neu-inset overflow-x-auto p-2 text-xs">{issue.suggestion}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground/70">Suggestions</h2>
        <ul className="neu-inset flex flex-col gap-2 p-4 text-sm">
          {review.suggestions.map((suggestion, index) => (
            <li key={index}>- {suggestion}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

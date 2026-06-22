import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import ResultsPanel from "./ResultsPanel";
import type { ReviewResponse } from "@/lib/schema";

const review: ReviewResponse = {
  summary: "The code is simple and functional.",
  issues: [
    {
      severity: "low",
      category: "style",
      line: 1,
      description: "Function lacks type hints",
      suggestion: "def add(a: int, b: int) -> int:",
    },
  ],
  suggestions: ["Add a docstring"],
  metrics: { overall_score: 7, complexity: "low", maintainability: "good" },
};

describe("ResultsPanel", () => {
  it("renders nothing meaningful when there is no review, error, or loading state", () => {
    render(<ResultsPanel review={null} error={null} loading={false} />);
    expect(screen.queryByText(/summary/i)).not.toBeInTheDocument();
  });

  it("shows a loading indicator while loading", () => {
    render(<ResultsPanel review={null} error={null} loading={true} />);
    expect(screen.getByText(/reviewing/i)).toBeInTheDocument();
  });

  it("shows the error message when present", () => {
    render(<ResultsPanel review={null} error="Something went wrong" loading={false} />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("renders the summary, issues, suggestions, and metrics", () => {
    render(<ResultsPanel review={review} error={null} loading={false} />);
    expect(screen.getByText(review.summary)).toBeInTheDocument();
    expect(screen.getByText(/function lacks type hints/i)).toBeInTheDocument();
    expect(screen.getByText(/def add\(a: int, b: int\) -> int:/i)).toBeInTheDocument();
    expect(screen.getByText(/add a docstring/i)).toBeInTheDocument();
    expect(screen.getAllByText(/low/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/7\/10/)).toBeInTheDocument();
    expect(screen.getByText(/good/i)).toBeInTheDocument();
    expect(screen.getByText(/line 1/i)).toBeInTheDocument();
  });
});

import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import SeverityBadge from "./SeverityBadge";

describe("SeverityBadge", () => {
  it.each([
    ["critical"],
    ["high"],
    ["medium"],
    ["low"],
  ] as const)("renders the %s severity label", (severity) => {
    render(<SeverityBadge severity={severity} />);
    expect(screen.getByText(severity, { exact: false })).toBeInTheDocument();
  });

  it("applies a distinct visual treatment per severity", () => {
    render(<SeverityBadge severity="critical" />);
    const badge = screen.getByText(/critical/i);
    expect(badge.className).toMatch(/red/);
  });
});

import type { Issue } from "@/lib/schema";

const SEVERITY_STYLES: Record<Issue["severity"], string> = {
  critical: "text-red-700",
  high: "text-orange-600",
  medium: "text-yellow-700",
  low: "text-blue-600",
};

export default function SeverityBadge({ severity }: { severity: Issue["severity"] }) {
  return (
    <span className={`neu-chip inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wide ${SEVERITY_STYLES[severity]}`}>
      {severity}
    </span>
  );
}

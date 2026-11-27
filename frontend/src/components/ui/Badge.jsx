const BADGE_VARIANTS = {
  blue: "bg-blue-50 text-[#2563EB] border-blue-200",
  violet: "bg-violet-50 text-[#7C3AED] border-violet-200",
  teal: "bg-teal-50 text-[#0D9488] border-teal-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  navy: "bg-[#172554] text-white border-[#172554]"
};

export function Badge({ children, variant = "slate", className = "" }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();
  const map = {
    published: "teal",
    completed: "teal",
    indexed: "teal",
    active: "teal",
    verified: "teal",
    success: "teal",
    learning: "blue",
    in_progress: "blue",
    processing: "violet",
    draft: "amber",
    pending: "amber",
    medium: "amber",
    failed: "red",
    critical: "red",
    high: "red",
    rejected: "red",
    archived: "slate",
    not_started: "slate"
  };

  return (
    <Badge variant={map[normalized] || "slate"}>
      {String(status || "unknown").replace(/_/g, " ")}
    </Badge>
  );
}

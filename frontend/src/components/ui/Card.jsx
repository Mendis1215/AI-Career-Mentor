export function Card({ children, className = "", padding = "p-5" }) {
  return (
    <div
      className={`bg-white border border-[#E2E8F0] rounded-xl shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 mb-4 ${className}`}>
      <div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="text-sm text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "blue",
  trend
}) {
  const accents = {
    blue: "bg-blue-50 text-[#2563EB]",
    violet: "bg-violet-50 text-[#7C3AED]",
    teal: "bg-teal-50 text-[#0D9488]",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-700"
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1.5 truncate">{value}</p>
          {subtitle && (
            <p className="text-xs text-[#64748B] mt-1 truncate">{subtitle}</p>
          )}
          {trend && (
            <span className="inline-block text-xs font-medium text-[#0D9488] mt-1">
              {trend}
            </span>
          )}
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              accents[accent] || accents.blue
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}

export function ProgressBar({
  value = 0,
  label,
  rightText,
  color = "#2563EB",
  height = "h-2"
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="space-y-1.5">
      {(label || rightText) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-700">{label}</span>
          <span className="font-semibold text-slate-900">
            {rightText ?? `${Math.round(clamped)}%`}
          </span>
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${height}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function CircularProgress({
  value = 0,
  size = 136,
  strokeWidth = 11,
  label = "Readiness"
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 75 ? "#0D9488" : clamped >= 45 ? "#2563EB" : "#F59E0B";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold text-slate-900">{Math.round(clamped)}%</span>
        <span className="text-[11px] font-medium text-[#64748B]">{label}</span>
      </div>
    </div>
  );
}

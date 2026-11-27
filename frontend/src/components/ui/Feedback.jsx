import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToastContext } from "../../context/ToastContext";

export function ToastContainer() {
  const { toasts, dismiss } = useToastContext();

  if (!toasts.length) return null;

  const styles = {
    success: {
      icon: CheckCircle2,
      ring: "border-teal-200 bg-white",
      iconColor: "text-[#0D9488]"
    },
    error: {
      icon: AlertCircle,
      ring: "border-red-200 bg-white",
      iconColor: "text-red-600"
    },
    warning: {
      icon: AlertTriangle,
      ring: "border-amber-200 bg-white",
      iconColor: "text-amber-600"
    },
    info: {
      icon: Info,
      ring: "border-blue-200 bg-white",
      iconColor: "text-[#2563EB]"
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((item) => {
        const cfg = styles[item.type] || styles.info;
        const Icon = cfg.icon;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-elevated ${cfg.ring}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <div className="flex-1 min-w-0">
              {item.title && (
                <p className="text-xs font-semibold text-slate-900">{item.title}</p>
              )}
              <p className="text-xs text-[#334155] mt-0.5 break-words">{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-white border border-dashed border-[#E2E8F0] rounded-xl">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      {description && (
        <p className="text-xs text-[#64748B] max-w-md mt-1.5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "h-4 w-full" }) {
  return <div className={`animate-pulse bg-slate-200/80 rounded-lg ${className}`} />;
}

export function Tabs({ tabs = [], active, onChange }) {
  return (
    <div className="flex items-center gap-1 border-b border-[#E2E8F0] overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = active === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              isActive
                ? "border-[#2563EB] text-[#2563EB]"
                : "border-transparent text-[#64748B] hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm focus:ring-[#2563EB]/30",
  ai: "ai-gradient hover:opacity-95 text-white shadow-sm focus:ring-[#7C3AED]/30",
  secondary:
    "bg-white hover:bg-slate-50 text-[#334155] border border-[#E2E8F0] focus:ring-slate-300",
  teal: "bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-sm focus:ring-[#0D9488]/30",
  danger:
    "bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-500/30",
  ghost: "bg-transparent hover:bg-slate-100 text-[#334155] focus:ring-slate-300"
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm rounded-lg gap-2",
  lg: "px-5 py-2.5 text-sm rounded-xl gap-2"
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

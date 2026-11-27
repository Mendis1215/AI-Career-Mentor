import { NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";

export function Sidebar({
  items = [],
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  brandTitle = "MentorAI",
  brandSubtitle = "Student Portal",
  dark = false
}) {
  const navContent = (isMobile = false) => (
    <div
      className={`flex flex-col h-full ${
        dark
          ? "bg-[#172554] text-slate-200 border-r border-slate-800"
          : "bg-white text-[#334155] border-r border-[#E2E8F0]"
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 px-4 flex items-center justify-between border-b ${
          dark ? "border-white/10" : "border-[#E2E8F0]"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl ai-gradient flex items-center justify-center text-white shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p
                className={`text-sm font-bold truncate ${
                  dark ? "text-white" : "text-slate-900"
                }`}
              >
                {brandTitle}
              </p>
              <p
                className={`text-[11px] truncate ${
                  dark ? "text-slate-300" : "text-[#64748B]"
                }`}
              >
                {brandSubtitle}
              </p>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`p-1.5 rounded-lg transition-colors ${
                dark
                  ? "hover:bg-white/10 text-slate-300"
                  : "hover:bg-slate-100 text-slate-500"
              }`}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isMobile && onCloseMobile?.()}
              className={({ isActive }) => {
                if (dark) {
                  return `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`;
                }
                return `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? item.ai
                      ? "ai-gradient text-white shadow-sm"
                      : "bg-blue-50 text-[#2563EB]"
                    : "text-[#334155] hover:bg-slate-100 hover:text-slate-900"
                }`;
              }}
              title={collapsed && !isMobile ? item.label : undefined}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {navContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

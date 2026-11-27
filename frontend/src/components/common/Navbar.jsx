import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  User as UserIcon,
  ChevronDown
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getDisplayName, getInitials } from "../../utils/formatters";

export function Navbar({
  onOpenMobileMenu,
  searchPlaceholder = "Search careers, skills, projects...",
  onSearch,
  profilePath = "/student/profile",
  settingsPath = "/student/settings"
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    } else if (query.trim()) {
      navigate(`/student/careers?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="hidden sm:flex items-center flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </form>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setDropdownOpen(false);
            }}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="w-2 h-2 rounded-full bg-[#2563EB] absolute top-2 right-2" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] rounded-xl shadow-elevated p-3 z-40">
              <p className="text-xs font-semibold text-slate-900 mb-2">Notifications</p>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Complete your profile, add skills, and ask the AI Career Mentor for personalized internship guidance.
              </p>
            </div>
          )}
        </div>

        {/* Help / Support */}
        <button
          type="button"
          onClick={() => navigate(user?.role === "admin" ? "/admin/settings" : "/student/mentor")}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 hidden sm:inline-flex"
          title="Help & AI Mentor"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* User Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDropdownOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#172554] text-white text-xs font-semibold flex items-center justify-center">
              {getInitials(user)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-tight">
                {getDisplayName(user)}
              </p>
              <p className="text-[11px] text-[#64748B] capitalize">{user?.role || "student"}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-[#E2E8F0] rounded-xl shadow-elevated py-1.5 z-40">
              <div className="px-3 py-2 border-b border-[#E2E8F0]">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {getDisplayName(user)}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
              </div>
              {user?.role !== "admin" && (
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate(profilePath);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                >
                  <UserIcon className="w-4 h-4 text-slate-400" />
                  My Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate(settingsPath);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Settings
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 hover:bg-red-50 border-t border-[#E2E8F0] mt-1"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

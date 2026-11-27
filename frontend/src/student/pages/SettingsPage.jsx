import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Bell, LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/FormControls";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState({
    roadmapReminders: true,
    aiDigest: true
  });

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out.");
    navigate("/login");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage account preferences, security, and session settings.
        </p>
      </div>

      <Card>
        <CardHeader title="Account Details" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="First Name" value={user?.firstName || ""} disabled />
          <Input label="Last Name" value={user?.lastName || ""} disabled />
          <Input label="Email Address" value={user?.email || ""} disabled />
          <Input label="Role" value={user?.role || "student"} disabled />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Password & Security"
          subtitle="Authentication uses signed JWT tokens"
        />
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
          <Shield className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Password update endpoints are not yet implemented in the backend (`shared/routes/authRoutes.js` provides register, login, me, and logout). Contact your administrator if you need a password change.
          </span>
        </div>
      </Card>

      <Card>
        <CardHeader title="Notification Preferences" />
        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#64748B]" />
              Roadmap milestone reminders
            </span>
            <input
              type="checkbox"
              checked={prefs.roadmapReminders}
              onChange={(e) => {
                setPrefs((p) => ({ ...p, roadmapReminders: e.target.checked }));
                toast.success("Preference updated.");
              }}
              className="rounded border-slate-300 text-[#2563EB]"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#64748B]" />
              AI skill-gap coaching tips
            </span>
            <input
              type="checkbox"
              checked={prefs.aiDigest}
              onChange={(e) => {
                setPrefs((p) => ({ ...p, aiDigest: e.target.checked }));
                toast.success("Preference updated.");
              }}
              className="rounded border-slate-300 text-[#2563EB]"
            />
          </label>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Sign Out</h3>
            <p className="text-xs text-[#64748B]">End your current authenticated session.</p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}

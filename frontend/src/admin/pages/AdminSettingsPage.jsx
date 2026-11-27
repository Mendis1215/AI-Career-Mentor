import { useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/FormControls";

export function AdminSettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Settings</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Career CMS administrator account & platform configuration overview.
        </p>
      </div>

      <Card>
        <CardHeader title="Administrator Profile" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="First Name" value={user?.firstName || ""} disabled />
          <Input label="Last Name" value={user?.lastName || ""} disabled />
          <Input label="Email" value={user?.email || ""} disabled />
          <Input label="Role" value={user?.role || "admin"} disabled />
        </div>
      </Card>

      <Card>
        <CardHeader title="Access Control" />
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB]" />
          <span>
            Admin routes require a valid JWT with `role === &quot;admin&quot;`.
          </span>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Sign Out</h3>
            <p className="text-xs text-[#64748B]">Terminate current admin session.</p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}

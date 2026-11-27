import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { adminCmsService } from "../services/adminCmsService";
import { extractArray, formatDateTime } from "../../utils/formatters";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/FormControls";
import { StatusBadge } from "../../components/ui/Badge";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function AuditLogsAdminPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backend404, setBackend404] = useState(false);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setBackend404(false);
    try {
      const data = await adminCmsService.getAuditLogs({ limit: 50 });
      setLogs(extractArray(data, ["logs", "auditLogs"]));
    } catch (err) {
      if (err.isNotFound) setBackend404(true);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchAction = actionFilter === "all" || log.action === actionFilter;
      const matchSearch =
        !q ||
        log.entityType?.toLowerCase().includes(q) ||
        log.entityName?.toLowerCase().includes(q) ||
        log.user?.email?.toLowerCase().includes(q);
      return matchAction && matchSearch;
    });
  }, [logs, search, actionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Track administrative actions across careers, skills, roadmaps, and knowledge documents.
        </p>
      </div>

      {backend404 && (
        <BackendNotice
          title="Audit Log Endpoints (/api/audit-logs) Not Mounted Yet"
          message="backend/careerCMS/routes/auditRoutes.js is not mounted in backend/app.js yet."
          onRetry={loadLogs}
        />
      )}

      <Card padding="p-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Input
            icon={Search}
            placeholder="Search by entity, admin email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            options={[
              { value: "all", label: "All Actions" },
              { value: "create", label: "Create" },
              { value: "update", label: "Update" },
              { value: "delete", label: "Delete" },
              { value: "publish", label: "Publish" },
              { value: "unpublish", label: "Unpublish" }
            ]}
          />
        </div>
      </Card>

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-6">
            <Skeleton className="h-32" />
          </div>
        ) : filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="px-4 py-3">Administrator</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Affected Entity</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs">
                      {log.user?.email || log.user?.name || "Admin"}
                    </td>
                    <td className="px-4 py-3 font-medium capitalize">{log.action}</td>
                    <td className="px-4 py-3">
                      {log.entityType} {log.entityName ? `(${log.entityName})` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={log.status || "success"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={ShieldCheck}
              title="No audit logs found"
              description="Administrative events will appear here when recorded by the backend."
            />
          </div>
        )}
      </Card>
    </div>
  );
}

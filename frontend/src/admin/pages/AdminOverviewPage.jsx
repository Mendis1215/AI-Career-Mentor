import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Wrench,
  FolderKanban,
  Award,
  Map,
  FileText,
  DatabaseZap,
  ArrowRight
} from "lucide-react";
import { adminCmsService } from "../services/adminCmsService";
import { extractArray, formatDateTime } from "../../utils/formatters";
import { Card, CardHeader, StatCard } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/Badge";
import { Skeleton, EmptyState } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function AdminOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [backend404, setBackend404] = useState(false);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setBackend404(false);
    const [statsRes, actRes] = await Promise.allSettled([
      adminCmsService.getDashboardStatistics(),
      adminCmsService.getRecentActivity(8)
    ]);

    if (
      (statsRes.status === "rejected" && statsRes.reason?.isNotFound) ||
      (actRes.status === "rejected" && actRes.reason?.isNotFound)
    ) {
      setBackend404(true);
    }

    if (statsRes.status === "fulfilled") setStats(statsRes.value);
    if (actRes.status === "fulfilled") {
      setActivities(extractArray(actRes.value, ["logs", "activities"]));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Career CMS Overview</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Monitor platform content, RAG knowledge documents, and publishing health.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/careers">
            <Button size="sm">Manage Careers</Button>
          </Link>
          <Link to="/admin/indexing">
            <Button size="sm" variant="ai">
              <DatabaseZap className="w-4 h-4" /> AI Indexing
            </Button>
          </Link>
        </div>
      </div>

      {backend404 && (
        <BackendNotice
          title="Career CMS Dashboard Endpoints Not Mounted Yet"
          message="The backend careerCMS/routes/* routers exist in backend/careerCMS/routes/ but are not currently mounted in backend/app.js (and import a missing shared/middleware/auth). Once mounted, statistics and audit logs will populate automatically."
          onRetry={loadOverview}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Careers"
          value={loading ? "—" : stats?.careers?.total ?? 0}
          subtitle={`${stats?.careers?.published ?? 0} published`}
          icon={Briefcase}
          accent="blue"
        />
        <StatCard
          title="Total Skills"
          value={loading ? "—" : stats?.skills?.total ?? 0}
          subtitle={`${stats?.skills?.careerSkillMappings ?? 0} career mappings`}
          icon={Wrench}
          accent="teal"
        />
        <StatCard
          title="Total Projects"
          value={loading ? "—" : stats?.projects?.total ?? 0}
          subtitle={`${stats?.projects?.published ?? 0} published`}
          icon={FolderKanban}
          accent="violet"
        />
        <StatCard
          title="Total Certifications"
          value={loading ? "—" : stats?.certifications?.total ?? 0}
          subtitle={`${stats?.certifications?.published ?? 0} published`}
          icon={Award}
          accent="amber"
        />
        <StatCard
          title="Total Roadmaps"
          value={loading ? "—" : stats?.roadmaps?.total ?? 0}
          subtitle={`${stats?.roadmapStages?.total ?? 0} stages`}
          icon={Map}
          accent="blue"
        />
        <StatCard
          title="Knowledge Documents"
          value={loading ? "—" : stats?.knowledgeDocuments?.total ?? 0}
          subtitle={`${stats?.knowledgeDocuments?.ragReady ?? 0} RAG-ready`}
          icon={FileText}
          accent="violet"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent Activity"
            subtitle="Latest administrator actions from Audit Logs"
            action={
              <Link
                to="/admin/audit-logs"
                className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          {loading ? (
            <Skeleton className="h-40" />
          ) : activities.length > 0 ? (
            <div className="divide-y divide-[#E2E8F0]">
              {activities.map((log, idx) => (
                <div
                  key={log._id || idx}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {log.action?.toUpperCase()} — {log.entityType}
                    </p>
                    <p className="text-[#64748B]">
                      {log.description || log.entityName || "CMS update"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={log.status || "success"} />
                    <span className="text-[#64748B]">{formatDateTime(log.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No recent activity loaded"
              description="Audit log entries appear here once Career CMS routes are mounted and admin actions are recorded."
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Quick Management" subtitle="Direct CMS shortcuts" />
          <div className="space-y-2.5">
            {[
              { label: "Manage Careers", to: "/admin/careers" },
              { label: "Manage Skills", to: "/admin/skills" },
              { label: "Career-Skill Mapping", to: "/admin/career-skills" },
              { label: "Roadmaps & Stages", to: "/admin/roadmaps" },
              { label: "Knowledge Base Docs", to: "/admin/knowledge" },
              { label: "RAG Indexing Status", to: "/admin/indexing" }
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/40 text-xs font-semibold text-slate-800 transition-colors"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

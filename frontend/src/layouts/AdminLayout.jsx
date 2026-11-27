import { useState } from "react";
import { Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Wrench,
  GitMerge,
  Map,
  Layers,
  FolderKanban,
  Award,
  BookOpen,
  FileText,
  DatabaseZap,
  ShieldCheck,
  Settings
} from "lucide-react";
import { Sidebar } from "../components/common/Sidebar";
import { Navbar } from "../components/common/Navbar";

const ADMIN_NAV_ITEMS = [
  { label: "Overview", to: "/admin", end: true, icon: LayoutDashboard },
  { label: "Careers", to: "/admin/careers", icon: Briefcase },
  { label: "Skills", to: "/admin/skills", icon: Wrench },
  { label: "Career-Skill Mapping", to: "/admin/career-skills", icon: GitMerge },
  { label: "Roadmaps", to: "/admin/roadmaps", icon: Map },
  { label: "Roadmap Stages", to: "/admin/roadmap-stages", icon: Layers },
  { label: "Projects", to: "/admin/projects", icon: FolderKanban },
  { label: "Certifications", to: "/admin/certifications", icon: Award },
  { label: "Resources", to: "/admin/resources", icon: BookOpen },
  { label: "Knowledge Documents", to: "/admin/knowledge", icon: FileText },
  { label: "AI Knowledge / Indexing", to: "/admin/indexing", icon: DatabaseZap },
  { label: "Audit Logs", to: "/admin/audit-logs", icon: ShieldCheck },
  { label: "Settings", to: "/admin/settings", icon: Settings }
];

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        items={ADMIN_NAV_ITEMS}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        brandTitle="Career CMS"
        brandSubtitle="Admin Console"
        dark
      />

      <div
        className={`flex-1 min-w-0 flex flex-col transition-all duration-200 ${
          collapsed ? "lg:pl-[74px]" : "lg:pl-64"
        }`}
      >
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          searchPlaceholder="Search CMS entities..."
          settingsPath="/admin/settings"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

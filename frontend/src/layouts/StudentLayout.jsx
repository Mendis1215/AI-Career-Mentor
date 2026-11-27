import { useState } from "react";
import { Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  Compass,
  BarChart3,
  Map,
  Sparkles,
  FolderGit2,
  Award,
  Github,
  Settings
} from "lucide-react";
import { Sidebar } from "../components/common/Sidebar";
import { Navbar } from "../components/common/Navbar";

const STUDENT_NAV_ITEMS = [
  { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
  { label: "My Profile", to: "/student/profile", icon: User },
  { label: "Career Explorer", to: "/student/careers", icon: Compass },
  { label: "Skill Gap Analysis", to: "/student/skill-gap", icon: BarChart3 },
  { label: "Learning Roadmap", to: "/student/roadmap", icon: Map },
  { label: "AI Career Mentor", to: "/student/mentor", icon: Sparkles, ai: true },
  { label: "Project Recommendations", to: "/student/projects", icon: FolderGit2 },
  { label: "Certifications & Resources", to: "/student/resources", icon: Award },
  { label: "GitHub Analysis", to: "/student/github", icon: Github },
  { label: "Settings", to: "/student/settings", icon: Settings }
];

export function StudentLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        items={STUDENT_NAV_ITEMS}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        brandTitle="MentorAI"
        brandSubtitle="Student Portal"
      />

      <div
        className={`flex-1 min-w-0 flex flex-col transition-all duration-200 ${
          collapsed ? "lg:pl-[74px]" : "lg:pl-64"
        }`}
      >
        <Navbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          profilePath="/student/profile"
          settingsPath="/student/settings"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

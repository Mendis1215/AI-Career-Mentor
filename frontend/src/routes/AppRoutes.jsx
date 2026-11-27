import { Navigate, Route, Routes } from "react-router-dom";
import { USER_ROLES } from "../utils/constants";
import { ProtectedRoute } from "../components/common/ProtectedRoute";

// Layouts
import { AuthLayout } from "../layouts/AuthLayout";
import { StudentLayout } from "../layouts/StudentLayout";
import { AdminLayout } from "../layouts/AdminLayout";

// Public & Auth Pages
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { NotFoundPage } from "../pages/NotFoundPage";

// Student Pages
import { OnboardingPage } from "../student/pages/OnboardingPage";
import { DashboardPage } from "../student/pages/DashboardPage";
import { ProfilePage } from "../student/pages/ProfilePage";
import { CareerExplorerPage } from "../student/pages/CareerExplorerPage";
import { CareerDetailsPage } from "../student/pages/CareerDetailsPage";
import { SkillGapPage } from "../student/pages/SkillGapPage";
import { RoadmapPage } from "../student/pages/RoadmapPage";
import { MentorChatPage } from "../student/pages/MentorChatPage";
import { ProjectsPage } from "../student/pages/ProjectsPage";
import { CertificationsResourcesPage } from "../student/pages/CertificationsResourcesPage";
import { GitHubAnalysisPage } from "../student/pages/GitHubAnalysisPage";
import { SettingsPage } from "../student/pages/SettingsPage";

// Admin Pages
import { AdminOverviewPage } from "../admin/pages/AdminOverviewPage";
import {
  CareersAdminPage,
  SkillsAdminPage,
  CareerSkillsAdminPage,
  RoadmapsAdminPage,
  RoadmapStagesAdminPage,
  ProjectsAdminPage,
  CertificationsAdminPage,
  ResourcesAdminPage
} from "../admin/pages/CmsEntitiesPages";
import { KnowledgeDocsAdminPage } from "../admin/pages/KnowledgeDocsAdminPage";
import { IndexingAdminPage } from "../admin/pages/IndexingAdminPage";
import { AuditLogsAdminPage } from "../admin/pages/AuditLogsAdminPage";
import { AdminSettingsPage } from "../admin/pages/AdminSettingsPage";

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.STUDENT, USER_ROLES.ADMIN]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="careers" element={<CareerExplorerPage />} />
        <Route path="careers/:careerId" element={<CareerDetailsPage />} />
        <Route path="skill-gap" element={<SkillGapPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="mentor" element={<MentorChatPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="resources" element={<CertificationsResourcesPage />} />
        <Route path="github" element={<GitHubAnalysisPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Career CMS */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="careers" element={<CareersAdminPage />} />
        <Route path="skills" element={<SkillsAdminPage />} />
        <Route path="career-skills" element={<CareerSkillsAdminPage />} />
        <Route path="roadmaps" element={<RoadmapsAdminPage />} />
        <Route path="roadmap-stages" element={<RoadmapStagesAdminPage />} />
        <Route path="projects" element={<ProjectsAdminPage />} />
        <Route path="certifications" element={<CertificationsAdminPage />} />
        <Route path="resources" element={<ResourcesAdminPage />} />
        <Route path="knowledge" element={<KnowledgeDocsAdminPage />} />
        <Route path="indexing" element={<IndexingAdminPage />} />
        <Route path="audit-logs" element={<AuditLogsAdminPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

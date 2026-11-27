import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Wrench,
  FolderGit2,
  Award,
  Map,
  Compass,
  ArrowRight,
  BarChart3,
  Github
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { READINESS_WEIGHTS } from "../../utils/constants";
import { extractArray, getDisplayName } from "../../utils/formatters";
import { Card, CardHeader, StatCard } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { CircularProgress, ProgressBar } from "../../components/ui/Progress";
import { Skeleton, EmptyState } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [backendWarning, setBackendWarning] = useState(false);

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [roadmap, setRoadmap] = useState(null);
  const [readiness, setReadiness] = useState(null);

  const [aiAdvice, setAiAdvice] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setBackendWarning(false);

    const results = await Promise.allSettled([
      studentService.getProfile(),
      studentService.getSkills(),
      studentService.getProjects(),
      studentService.getCertifications(),
      studentService.getStudentRoadmap(),
      studentService.getCareerRecommendations()
    ]);

    const any404 = results.some(
      (r) => r.status === "rejected" && r.reason?.isNotFound
    );
    if (any404) {
      setBackendWarning(true);
    }

    if (results[0].status === "fulfilled") setProfile(results[0].value);
    if (results[1].status === "fulfilled") {
      setSkills(extractArray(results[1].value, ["skills"]));
    }
    if (results[2].status === "fulfilled") {
      setProjects(extractArray(results[2].value, ["projects"]));
    }
    if (results[3].status === "fulfilled") {
      setCertifications(extractArray(results[3].value, ["certifications"]));
    }
    if (results[4].status === "fulfilled") {
      setRoadmap(results[4].value);
    }
    if (results[5].status === "fulfilled") {
      const rec = results[5].value;
      setReadiness(rec?.readiness || rec?.overallReadiness || null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleGenerateAiRecommendations = async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const res = await aiService.generateCareerGuidance({
        question:
          "Based on my current student profile, what are my top 3 actionable next steps to improve internship readiness?"
      });
      setAiAdvice(res);
    } catch (err) {
      setAiError(err.message || "Could not generate AI guidance right now.");
    } finally {
      setAiLoading(false);
    }
  };

  const overallScore =
    readiness?.overallScore ?? readiness?.score ?? null;

  const breakdown = readiness?.breakdown || {};

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-[#172554] to-[#1E3A8A] text-white border-0 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-200">
              Student Dashboard
            </p>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {getDisplayName(user)}
            </h1>
            <p className="text-sm text-blue-100">
              {profile?.degreeProgram || "Set your degree program"}
              {profile?.careerGoal ? ` • Target: ${profile.careerGoal}` : ""}
            </p>
            <p className="text-xs text-blue-200/90 pt-1">
              Consistent daily progress across skills, projects, and GitHub turns academic knowledge into internship offers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/student/mentor">
              <Button variant="ai">
                <Sparkles className="w-4 h-4" /> Ask AI Mentor
              </Button>
            </Link>
            <Link to="/student/onboarding">
              <Button variant="secondary">Update Setup</Button>
            </Link>
          </div>
        </div>
      </Card>

      {backendWarning && (
        <BackendNotice
          title="Some Student Data Endpoints Returned 404"
          message="Your backend currently mounts /api/auth/* and /api/ai/*. The student/* and careerCMS/* routers exist in backend/ but are not mounted in backend/app.js yet. AI Mentor features work directly; student profile & catalog stats will populate automatically once those routes are mounted."
          onRetry={loadDashboard}
        />
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Skills Tracked"
          value={loading ? "—" : skills.length}
          subtitle="Verified & self-assessed"
          icon={Wrench}
          accent="blue"
        />
        <StatCard
          title="Projects"
          value={loading ? "—" : projects.length}
          subtitle="Portfolio implementations"
          icon={FolderGit2}
          accent="violet"
        />
        <StatCard
          title="Certifications"
          value={loading ? "—" : certifications.length}
          subtitle="Credentials recorded"
          icon={Award}
          accent="teal"
        />
        <StatCard
          title="Roadmap Progress"
          value={
            roadmap?.overallProgress !== undefined
              ? `${roadmap.overallProgress}%`
              : "—"
          }
          subtitle={roadmap?.title || "Select a target career"}
          icon={Map}
          accent="amber"
        />
      </div>

      {/* Main Grid: Readiness + AI Recommendations */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Internship Readiness Card */}
        <Card className="lg:col-span-1">
          <CardHeader
            title="Internship Readiness"
            subtitle="Weighted readiness breakdown"
          />

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-32 w-32 rounded-full mx-auto" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col items-center py-2">
                <CircularProgress
                  value={overallScore ?? 0}
                  label={overallScore !== null ? "Ready" : "No Score Yet"}
                />
                {overallScore === null && (
                  <p className="text-xs text-[#64748B] text-center mt-2">
                    Select a target career and connect student endpoints to compute your live score.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                {READINESS_WEIGHTS.map((item) => (
                  <ProgressBar
                    key={item.key}
                    label={`${item.label} (${item.weight}%)`}
                    value={breakdown[item.key] ?? 0}
                    rightText={
                      breakdown[item.key] !== undefined
                        ? `${Math.round(breakdown[item.key])}%`
                        : "—"
                    }
                    color={item.color}
                  />
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* AI Career Recommendations */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader
            title="AI Career Recommendations"
            subtitle="Personalized next steps from Gemini + RAG"
            action={
              <Button
                variant="ai"
                size="sm"
                loading={aiLoading}
                onClick={handleGenerateAiRecommendations}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiAdvice ? "Refresh Guidance" : "Generate AI Guidance"}
              </Button>
            }
          />

          {aiError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 mb-3">
              {aiError}
            </div>
          )}

          {aiLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : aiAdvice ? (
            <div className="space-y-4 flex-1">
              <div className="p-4 rounded-xl ai-gradient-soft border border-violet-200/70 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {aiAdvice.answer}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <span>
                  RAG knowledge documents used:{" "}
                  <strong className="text-slate-900">
                    {aiAdvice.metadata?.knowledgeCount ?? 0}
                  </strong>
                </span>
                <Link
                  to="/student/mentor"
                  className="text-[#7C3AED] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  Continue in AI Mentor <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title="Ready for personalized AI guidance"
              description="Click 'Generate AI Guidance' to call /api/ai/career-guidance using your stored student profile and career context."
              action={
                <Button variant="ai" size="sm" onClick={handleGenerateAiRecommendations}>
                  Generate Now
                </Button>
              }
            />
          )}
        </Card>
      </div>

      {/* Quick Actions & Roadmap Preview */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Quick Actions" subtitle="Recommended next steps" />
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              {
                label: "Explore Careers",
                to: "/student/careers",
                icon: Compass,
                desc: "Browse target roles"
              },
              {
                label: "Analyze Skill Gap",
                to: "/student/skill-gap",
                icon: BarChart3,
                desc: "Check missing skills"
              },
              {
                label: "Recommended Projects",
                to: "/student/projects",
                icon: FolderGit2,
                desc: "Build portfolio apps"
              },
              {
                label: "GitHub Analysis",
                to: "/student/github",
                icon: Github,
                desc: "Review your repos"
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-blue-50/30 transition-colors flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.label}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Learning Roadmap Preview"
            subtitle="Your current milestone track"
            action={
              <Link to="/student/roadmap" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Open Roadmap
              </Link>
            }
          />
          {roadmap?.stages?.length ? (
            <div className="space-y-3">
              {roadmap.stages.slice(0, 3).map((stage, i) => (
                <div
                  key={stage._id || i}
                  className="p-3 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{stage.title}</p>
                    <p className="text-xs text-[#64748B]">Stage {stage.stageNumber || i + 1}</p>
                  </div>
                  <span className="text-xs font-medium text-[#2563EB]">
                    {stage.completed ? "Completed" : "In Progress"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Map}
              title="No active roadmap loaded"
              description="Explore careers and select a target career to view your personalized learning stages."
              action={
                <Link to="/student/roadmap">
                  <Button variant="secondary" size="sm">View Roadmaps</Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>
    </div>
  );
}

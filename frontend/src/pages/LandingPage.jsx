import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  Target,
  BarChart3,
  Map,
  FolderGit2,
  Github,
  Award,
  CheckCircle2,
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const FEATURES = [
  {
    icon: Target,
    title: "Career Path Explorer",
    desc: "Compare curated industry roles, responsibilities, and required technical & soft skills."
  },
  {
    icon: BarChart3,
    title: "Deterministic Skill Gap Analysis",
    desc: "Measure your current proficiency against career requirements with clear priority gaps."
  },
  {
    icon: Map,
    title: "Personalized Learning Roadmaps",
    desc: "Follow stage-by-stage milestones linking verified courses, tutorials, and practice tasks."
  },
  {
    icon: Sparkles,
    title: "AI Career Mentor (LLM + RAG)",
    desc: "Ask questions grounded in your profile and curated Career CMS knowledge documents.",
    ai: true
  },
  {
    icon: FolderGit2,
    title: "Project Recommendations",
    desc: "Build portfolio-worthy projects with AI-generated implementation stages and improvements."
  },
  {
    icon: Github,
    title: "GitHub Portfolio Analysis",
    desc: "Evaluate repositories, tech diversity, and documentation quality for internship readiness."
  }
];

const JOURNEY_STEPS = [
  "Register & Academic Onboarding",
  "Explore Target Careers",
  "Analyze Skill Gaps",
  "Follow Learning Roadmap",
  "Build Projects & Certifications",
  "Refine GitHub & Internship Readiness"
];

const FAQS = [
  {
    q: "How does the AI Career Mentor avoid generic or made-up advice?",
    a: "Our backend pairs deterministic skill-gap & readiness calculations with Retrieval-Augmented Generation (RAG) over curated Career CMS knowledge documents and your verified student profile."
  },
  {
    q: "How is my Internship Readiness Score calculated?",
    a: "Readiness combines Skills (40%), Projects (20%), Certifications (10%), GitHub Activity (10%), Learning Progress (10%), and Profile Completion (10%)."
  },
  {
    q: "Can administrators manage careers, roadmaps, and AI knowledge?",
    a: "Yes. The Career CMS console lets admins create, publish, map skills, organize roadmap stages, upload knowledge documents, and monitor indexing & audit logs."
  }
];

export function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const dashboardTarget = isAdmin ? "/admin" : "/student/dashboard";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#334155]">
      {/* Top Public Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl ai-gradient flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-base font-bold text-slate-900">MentorAI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#features" className="hover:text-slate-900">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900">How It Works</a>
            <a href="#ai-engine" className="hover:text-slate-900">AI Mentor</a>
            <a href="#faq" className="hover:text-slate-900">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={dashboardTarget}>
                <Button>
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileMenu((v) => !v)}
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block text-sm font-medium">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="block text-sm font-medium">How It Works</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="block text-sm font-medium">FAQ</a>
            <div className="pt-2 flex gap-2">
              <Link to="/login" className="flex-1">
                <Button variant="secondary" className="w-full">Sign In</Button>
              </Link>
              <Link to="/register" className="flex-1">
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 border border-violet-200 text-xs font-semibold text-[#7C3AED]">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Career & Internship Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-[1.12]">
              Build Your Career with AI-Powered Guidance.
            </h1>

            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
              Help students discover their career potential, identify missing skills, create personalized learning roadmaps, and prepare for internships using AI-powered guidance.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={isAuthenticated ? dashboardTarget : "/register"}>
                <Button size="lg">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="secondary" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488]" /> Skill Gap Scoring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488]" /> RAG-Grounded AI Mentor
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488]" /> GitHub Portfolio Review
              </span>
            </div>
          </div>

          {/* SaaS Dashboard Preview Mockup */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-elevated p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              </div>
              <span className="text-[11px] font-medium text-[#64748B]">
                Student Readiness Overview
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] font-medium">Internship Readiness</p>
                <p className="text-3xl font-bold text-[#172554] mt-1">78%</p>
                <div className="mt-3 space-y-2">
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-4/5 bg-[#2563EB] rounded-full" />
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full w-3/4 bg-[#0D9488] rounded-full" />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl ai-gradient-soft border border-violet-200/70">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED]">
                  <Sparkles className="w-3.5 h-3.5" /> AI Career Mentor
                </div>
                <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                  “Focus on SQL window functions and deploy 1 end-to-end ML API on GitHub to boost your Data Scientist readiness.”
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "Matched Skills", value: "8 / 11", color: "text-[#0D9488]" },
                { label: "Roadmap Stage", value: "Stage 3", color: "text-[#2563EB]" },
                { label: "GitHub Repos", value: "12 Public", color: "text-slate-900" }
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-xl border border-[#E2E8F0]">
                  <p className={`text-sm font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="py-20 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Platform Features
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              Everything students need to bridge university and industry
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/50 hover:bg-white hover:shadow-card transition-all"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                      feat.ai
                        ? "ai-gradient text-white"
                        : "bg-blue-50 text-[#2563EB]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="text-sm text-[#64748B] mt-2 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Student Journey */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
              Student Career Journey
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              A clear path from onboarding to internship offers
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {JOURNEY_STEPS.map((step, idx) => (
              <div
                key={step}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-start gap-4"
              >
                <span className="w-8 h-8 rounded-lg bg-[#172554] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{step}</h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    Guided milestones synced with your profile and target career.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Engine Highlight */}
      <section id="ai-engine" className="py-20 bg-[#172554] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-violet-200">
              <Sparkles className="w-3.5 h-3.5" /> Powered by Gemini + RAG
            </div>
            <h2 className="text-3xl font-bold text-white">
              Transparent AI explanations, not guesswork.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Readiness scores and skill gaps are computed by structured business logic. The AI Mentor explains what those numbers mean, recommends projects, and cites retrieved knowledge documents.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Sparkles, title: "Conversational Mentor", text: "Multi-turn chat with saved history." },
              { icon: BarChart3, title: "Skill Gap Coaching", text: "Prioritized explanations per missing skill." },
              { icon: Award, title: "Certification Picks", text: "Aligned to target career competencies." },
              { icon: Github, title: "GitHub Action Plan", text: "Practical README & repo improvements." }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <Icon className="w-5 h-5 text-violet-300 mb-2" />
                  <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                  <p className="text-xs text-slate-300 mt-1">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="border border-[#E2E8F0] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-sm text-[#64748B] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span className="font-semibold text-slate-800">MentorAI</span>
            <span>— AI Career Mentor Platform</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-slate-900">Sign In</Link>
            <Link to="/register" className="hover:text-slate-900">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

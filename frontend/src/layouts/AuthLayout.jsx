import { Link, Outlet } from "react-router-dom";
import { Sparkles, CheckCircle2 } from "lucide-react";

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] grid lg:grid-cols-2">
      {/* Left Promotional Split */}
      <div className="hidden lg:flex flex-col justify-between bg-[#172554] text-white p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #2563EB 0%, transparent 45%), radial-gradient(circle at 80% 80%, #7C3AED 0%, transparent 45%)"
          }}
        />
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl ai-gradient flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-none">
                MentorAI
              </span>
              <span className="text-xs text-slate-300">AI Career Mentor Platform</span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-3xl font-bold text-white leading-tight">
            Turn your university skills into internship readiness.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Combine deterministic skill-gap scoring with RAG-grounded Gemini career guidance, tailored roadmaps, and GitHub portfolio feedback.
          </p>
          <div className="space-y-3 pt-2">
            {[
              "Personalized career matching & skill-gap breakdown",
              "Interactive learning roadmaps & portfolio projects",
              "24/7 AI Career Mentor backed by curated CMS knowledge"
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Built for university students & early-career engineers.
        </p>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-center">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl ai-gradient flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">MentorAI</span>
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Github, Sparkles, RefreshCw, ExternalLink, Users, BookMarked } from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { useToast } from "../../hooks/useToast";
import { Card, CardHeader, StatCard } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";
import { DistributionBarChart } from "../../components/charts/Charts";
import { EmptyState } from "../../components/ui/Feedback";
import { AiMessageContent } from "../../ai/components/AiMessageContent";

export function GitHubAnalysisPage() {
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [targetCareer, setTargetCareer] = useState("");
  const [githubProfile, setGithubProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiImprovement, setAiImprovement] = useState(null);
  const [aiAlignment, setAiAlignment] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadGitHubProfile = useCallback(async () => {
    setLoadingProfile(true);
    try {
      const data = await studentService.getGitHubProfile();
      setGithubProfile(data);
      if (data?.githubUsername) setUsername(data.githubUsername);
    } catch {
      setGithubProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    loadGitHubProfile();
  }, [loadGitHubProfile]);

  const handleAnalyzeAccount = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setAnalyzing(true);
    try {
      const data = await studentService.analyzeGitHub({
        githubUsername: username.trim()
      });
      setGithubProfile(data);
      toast.success("GitHub profile analyzed.");
    } catch (err) {
      toast.error(err.message || "Unable to run student GitHub sync.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAiPortfolioReview = async () => {
    setAiLoading(true);
    try {
      const payload = {
        username: username.trim() || githubProfile?.githubUsername || null,
        githubData: githubProfile || null
      };
      const [aRes, impRes] = await Promise.all([
        aiService.analyzeGitHub(payload),
        aiService.getGitHubImprovementPlan(payload)
      ]);
      setAiAnalysis(aRes);
      setAiImprovement(impRes);

      if (targetCareer.trim()) {
        const alignRes = await aiService.evaluateGitHubCareerAlignment({
          ...payload,
          careerTitle: targetCareer.trim()
        });
        setAiAlignment(alignRes);
      }
    } catch (err) {
      toast.error(err.message || "AI GitHub analysis failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const languageData = Array.isArray(githubProfile?.languages)
    ? githubProfile.languages.map((l) => ({
        name: l.language || l.name || "Other",
        value: l.repositoryCount || l.count || l.percentage || 1
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">GitHub Portfolio Analysis</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Review your public repositories, languages, and AI improvement recommendations.
          </p>
        </div>
        <Button variant="ai" loading={aiLoading} onClick={handleAiPortfolioReview}>
          <Sparkles className="w-4 h-4" /> AI Portfolio Feedback
        </Button>
      </div>

      {/* Connect / Analyze Form */}
      <Card>
        <form onSubmit={handleAnalyzeAccount} className="grid sm:grid-cols-3 gap-3 items-end">
          <Input
            label="GitHub Username"
            icon={Github}
            placeholder="e.g. octocat"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Input
            label="Target Career (for AI alignment)"
            placeholder="e.g. Software Engineer"
            value={targetCareer}
            onChange={(e) => setTargetCareer(e.target.value)}
          />
          <Button type="submit" loading={analyzing}>
            <RefreshCw className="w-4 h-4" /> Sync GitHub Profile
          </Button>
        </form>
      </Card>

      {/* Metrics */}
      {githubProfile ? (
        <>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {githubProfile.avatarUrl ? (
                  <img
                    src={githubProfile.avatarUrl}
                    alt={githubProfile.githubUsername}
                    className="w-14 h-14 rounded-full border border-[#E2E8F0]"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#172554] text-white flex items-center justify-center">
                    <Github className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    @{githubProfile.githubUsername || githubProfile.username}
                  </h2>
                  {githubProfile.bio && (
                    <p className="text-xs text-[#64748B] mt-0.5">{githubProfile.bio}</p>
                  )}
                </div>
              </div>
              {githubProfile.profileUrl && (
                <a
                  href={githubProfile.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Open GitHub <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </Card>

          <div className="grid sm:grid-cols-3 gap-4">
            <StatCard
              title="Public Repositories"
              value={githubProfile.publicRepositories ?? 0}
              icon={BookMarked}
              accent="blue"
            />
            <StatCard
              title="Followers"
              value={githubProfile.followers ?? 0}
              icon={Users}
              accent="teal"
            />
            <StatCard
              title="Following"
              value={githubProfile.following ?? 0}
              icon={Users}
              accent="slate"
            />
          </div>

          {languageData.length > 0 && (
            <Card>
              <CardHeader title="Programming Languages" />
              <DistributionBarChart data={languageData} color="#2563EB" />
            </Card>
          )}

          {githubProfile.analyzedLanguages?.length > 0 && languageData.length === 0 && (
            <Card>
              <CardHeader title="Detected Languages" />
              <div className="flex flex-wrap gap-2">
                {githubProfile.analyzedLanguages.map((lang) => (
                  <Badge key={lang} variant="blue">{lang}</Badge>
                ))}
              </div>
            </Card>
          )}
        </>
      ) : !loadingProfile ? (
        <EmptyState
          icon={Github}
          title="No connected GitHub profile loaded"
          description="Enter your GitHub username above to sync your profile, or run AI Portfolio Feedback once connected."
        />
      ) : null}

      {/* AI Results */}
      {(aiAnalysis || aiImprovement || aiAlignment) && (
        <div className="grid lg:grid-cols-2 gap-6">
          {aiAnalysis && (
            <Card className="ai-gradient-soft border-violet-200">
              <CardHeader title="AI Profile Strengths & Analysis" />
              <AiMessageContent content={aiAnalysis.analysis} />
            </Card>
          )}
          {aiImprovement && (
            <Card>
              <CardHeader title="AI Improvement Plan" />
              <AiMessageContent content={aiImprovement.analysis} />
            </Card>
          )}
          {aiAlignment && (
            <Card className="lg:col-span-2">
              <CardHeader title={`Career Alignment: ${targetCareer}`} />
              <AiMessageContent content={aiAlignment.analysis} />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

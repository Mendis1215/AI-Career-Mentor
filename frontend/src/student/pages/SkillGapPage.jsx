import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, CheckCircle2, AlertCircle, BarChart3 } from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { extractArray } from "../../utils/formatters";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/FormControls";
import { StatusBadge } from "../../components/ui/Badge";
import { ProgressBar } from "../../components/ui/Progress";
import { SkillComparisonBarChart, SkillRadarChart } from "../../components/charts/Charts";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";

const LEVEL_SCORE = {
  none: 0,
  beginner: 25,
  intermediate: 50,
  advanced: 75,
  expert: 100
};

export function SkillGapPage() {
  const [searchParams] = useSearchParams();
  const initialCareerId = searchParams.get("careerId") || "";
  const initialCareerTitle = searchParams.get("career") || "";

  const [careerId, setCareerId] = useState(initialCareerId);
  const [careerTitle, setCareerTitle] = useState(initialCareerTitle);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const [aiExplanation, setAiExplanation] = useState(null);
  const [aiPriorities, setAiPriorities] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const loadSkillGap = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentService.getStudentSkillGap();
      setAnalysis(data);
      if (data?.career?.name && !careerTitle) {
        setCareerTitle(data.career.name);
      }
    } catch {
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, [careerTitle]);

  useEffect(() => {
    loadSkillGap();
  }, [loadSkillGap]);

  const skillGaps = useMemo(
    () => extractArray(analysis, ["skillGaps", "gaps"]),
    [analysis]
  );

  const chartData = useMemo(
    () =>
      skillGaps.slice(0, 8).map((item) => ({
        name: item.skillName || item.skill?.name || "Skill",
        current: LEVEL_SCORE[item.studentProficiency || "none"] ?? 0,
        target: LEVEL_SCORE[item.requiredProficiency || "intermediate"] ?? 50
      })),
    [skillGaps]
  );

  const handleExplainSkillGap = async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const [expRes, prioRes] = await Promise.all([
        aiService.explainSkillGap({
          careerId: careerId || null,
          careerTitle: careerTitle || null,
          skillGapAnalysis: analysis || null,
          question: careerTitle
            ? `Explain my skill gaps for ${careerTitle}, which skills I already have, and what topics I should learn next.`
            : "Explain my current skill gaps for my target career and recommend what I should learn next."
        }),
        aiService.getSkillLearningPriorities({
          careerId: careerId || null,
          careerTitle: careerTitle || null,
          skillGapAnalysis: analysis || null
        })
      ]);
      setAiExplanation(expRes);
      setAiPriorities(prioRes);
    } catch (err) {
      setAiError(err.message || "Failed to generate AI skill-gap explanation.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Skill Gap Analysis</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Compare your current proficiency against target career requirements with AI coaching.
          </p>
        </div>

        <Button variant="ai" onClick={handleExplainSkillGap} loading={aiLoading}>
          <Sparkles className="w-4 h-4" /> Explain with AI
        </Button>
      </div>

      {/* Career Context Filter */}
      <Card padding="p-4">
        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <Input
            label="Target Career Title"
            placeholder="e.g. Data Scientist"
            value={careerTitle}
            onChange={(e) => setCareerTitle(e.target.value)}
          />
          <Input
            label="Career ID (optional)"
            placeholder="MongoDB ObjectId"
            value={careerId}
            onChange={(e) => setCareerId(e.target.value)}
          />
          <Button variant="secondary" onClick={loadSkillGap} loading={loading}>
            Refresh Skill Gap Data
          </Button>
        </div>
      </Card>

      {/* Charts */}
      {chartData.length > 0 ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Current vs Target Proficiency" />
            <SkillComparisonBarChart data={chartData} />
          </Card>
          <Card>
            <CardHeader title="Competency Radar" />
            <SkillRadarChart data={chartData} />
          </Card>
        </div>
      ) : loading ? (
        <Skeleton className="h-64" />
      ) : (
        <EmptyState
          icon={BarChart3}
          title="No calculated skill gap data available yet"
          description="Deterministic skill-gap calculation requires /api/student/careers/skill-gap to be mounted and a target career selected. You can still generate a personalized AI Skill Gap Explanation below."
          action={
            <Button variant="ai" size="sm" onClick={handleExplainSkillGap} loading={aiLoading}>
              Generate AI Skill Gap Analysis
            </Button>
          }
        />
      )}

      {/* Skill Gap Breakdown Table */}
      {skillGaps.length > 0 && (
        <Card>
          <CardHeader title="Detailed Skill Gap Breakdown" />
          <div className="space-y-4">
            {skillGaps.map((item, idx) => {
              const currentScore = LEVEL_SCORE[item.studentProficiency || "none"] ?? 0;
              const isMet = item.status === "met" || item.gapPercentage === 0;
              return (
                <div
                  key={item.skillId || idx}
                  className="p-4 rounded-xl border border-[#E2E8F0] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isMet ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                      )}
                      <span className="text-sm font-semibold text-slate-900">
                        {item.skillName || item.skill?.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#64748B]">
                        Current: <strong>{item.studentProficiency || "missing"}</strong> → Target:{" "}
                        <strong>{item.requiredProficiency}</strong>
                      </span>
                      <StatusBadge status={item.priority || (isMet ? "completed" : "pending")} />
                    </div>
                  </div>
                  <ProgressBar
                    value={currentScore}
                    color={isMet ? "#0D9488" : "#2563EB"}
                    rightText={isMet ? "Met" : `${item.gapPercentage ?? 0}% gap`}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* AI Skill Gap Analysis Section */}
      {aiError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {aiError}
        </div>
      )}

      {(aiExplanation || aiPriorities) && (
        <div className="grid lg:grid-cols-2 gap-6">
          {aiExplanation && (
            <Card className="ai-gradient-soft border-violet-200">
              <CardHeader
                title="AI Skill Gap Explanation"
                subtitle="Grounded in your profile & retrieved knowledge"
              />
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {aiExplanation.explanation}
              </p>
            </Card>
          )}
          {aiPriorities && (
            <Card className="border-blue-200 bg-blue-50/30">
              <CardHeader
                title="Recommended Learning Priorities"
                subtitle="Suggested order of focus"
              />
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {aiPriorities.explanation}
              </p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Circle, Lock, Sparkles, Map as MapIcon } from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { useToast } from "../../hooks/useToast";
import { extractArray } from "../../utils/formatters";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { ProgressBar } from "../../components/ui/Progress";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";

export function RoadmapPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const roadmapIdParam = searchParams.get("roadmapId");

  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState(null);
  const [stages, setStages] = useState([]);
  const [selectedStage, setSelectedStage] = useState(null);

  const [aiGuidance, setAiGuidance] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const loadRoadmap = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentService.getStudentRoadmap();
      setRoadmap(data);
      const stageList = extractArray(data, ["stages", "roadmapStages"]);
      setStages(stageList);
      if (stageList.length) setSelectedStage(stageList[0]);
    } catch {
      if (roadmapIdParam) {
        try {
          const stageRes = await studentService.getRoadmapStages(roadmapIdParam);
          const list = extractArray(stageRes, ["stages", "roadmapStages"]);
          setStages(list);
          if (list.length) setSelectedStage(list[0]);
        } catch {
          setStages([]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [roadmapIdParam]);

  useEffect(() => {
    loadRoadmap();
  }, [loadRoadmap]);

  const handleToggleStage = async (stage) => {
    try {
      await studentService.updateRoadmapProgress({
        stageId: stage._id,
        completed: !stage.completed
      });
      toast.success("Roadmap progress updated.");
      loadRoadmap();
    } catch (err) {
      toast.error(err.message || "Unable to update roadmap progress on backend.");
    }
  };

  const handleAskStageAi = async (stage) => {
    setAiLoading(true);
    try {
      const res = await aiService.generateRoadmapStageGuidance({
        roadmapTitle: roadmap?.title || "Career Learning Roadmap",
        stageTitle: stage?.title || "Current Learning Stage",
        question: `How should I study and complete "${stage?.title || "this stage"}" effectively given my current skills?`,
        roadmapId: roadmap?._id || roadmapIdParam || null,
        stageId: stage?._id || null
      });
      setAiGuidance(res.guidance);
    } catch (err) {
      toast.error(err.message || "Could not load AI stage guidance.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Personalized Learning Roadmap</h1>
          <p className="text-sm text-[#64748B] mt-1">
            {roadmap?.title || "Stage-by-stage learning milestones toward your target career."}
          </p>
        </div>

        <Button
          variant="ai"
          loading={aiLoading}
          onClick={() => handleAskStageAi(selectedStage || { title: "My Career Roadmap" })}
        >
          <Sparkles className="w-4 h-4" /> AI Roadmap Advice
        </Button>
      </div>

      {roadmap && (
        <Card>
          <ProgressBar
            label={`Overall Progress — ${roadmap.title || "Roadmap"}`}
            value={roadmap.overallProgress ?? 0}
            color="#0D9488"
            height="h-2.5"
          />
        </Card>
      )}

      {aiGuidance && (
        <Card className="ai-gradient-soft border-violet-200">
          <CardHeader title="AI Roadmap Stage Guidance" />
          <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {aiGuidance}
          </p>
        </Card>
      )}

      {loading ? (
        <Skeleton className="h-64" />
      ) : stages.length > 0 ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Vertical Timeline */}
          <div className="lg:col-span-2 space-y-4">
            {stages.map((stage, idx) => {
              const isCompleted = Boolean(stage.completed);
              const isCurrent = Boolean(stage.inProgress || (!isCompleted && idx === 0));
              const isLocked = Boolean(stage.locked);
              const isSelected = selectedStage?._id === stage._id;

              return (
                <div key={stage._id || idx} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? "bg-[#0D9488] text-white"
                          : isCurrent
                            ? "bg-[#2563EB] text-white"
                            : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isLocked ? (
                        <Lock className="w-4 h-4" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </div>
                    {idx < stages.length - 1 && (
                      <div className="w-0.5 flex-1 bg-[#E2E8F0] my-1" />
                    )}
                  </div>

                  <Card
                    className={`flex-1 cursor-pointer transition-all ${
                      isSelected ? "ring-2 ring-[#2563EB]/30 border-[#2563EB]" : ""
                    }`}
                  >
                    <div
                      onClick={() => setSelectedStage(stage)}
                      className="flex flex-wrap items-start justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#64748B]">
                          Stage {stage.stageNumber || idx + 1}
                        </p>
                        <h3 className="text-base font-semibold text-slate-900">
                          {stage.title}
                        </h3>
                      </div>
                      <StatusBadge
                        status={
                          isCompleted
                            ? "completed"
                            : isCurrent
                              ? "in_progress"
                              : isLocked
                                ? "archived"
                                : "pending"
                        }
                      />
                    </div>
                    <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                      {stage.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      <Button
                        size="sm"
                        variant={isCompleted ? "secondary" : "teal"}
                        disabled={isLocked}
                        onClick={() => handleToggleStage(stage)}
                      >
                        {isCompleted ? "Completed" : "Mark Stage Complete"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAskStageAi(stage)}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" /> Explain Stage
                      </Button>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>

          {/* Stage Details Panel */}
          <Card className="h-fit">
            <CardHeader
              title={selectedStage?.title || "Stage Details"}
              subtitle="Objectives & recommended resources"
            />
            {selectedStage ? (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                    Learning Objectives
                  </p>
                  {selectedStage.learningObjectives?.length ? (
                    <ul className="space-y-1.5 text-xs text-[#334155] list-disc pl-4">
                      {selectedStage.learningObjectives.map((obj, i) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#64748B]">No objectives listed.</p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                    Skills Covered
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStage.skills?.length ? (
                      selectedStage.skills.map((s, i) => (
                        <Badge key={s._id || i} variant="blue">
                          {s.name || s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-[#64748B]">None listed</span>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={MapIcon}
          title="No personalized roadmap available yet"
          description="Your student roadmap endpoints (/api/student/roadmap) are not mounted yet, or you haven't selected a career. You can still generate AI roadmap guidance right now."
          action={
            <Button
              variant="ai"
              size="sm"
              loading={aiLoading}
              onClick={() => handleAskStageAi({ title: "Software Engineering & Data Science" })}
            >
              Generate AI Roadmap Guidance
            </Button>
          }
        />
      )}
    </div>
  );
}

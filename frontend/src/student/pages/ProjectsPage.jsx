import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, FolderGit2, Sparkles, CheckCircle2, ExternalLink } from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { extractArray } from "../../utils/formatters";
import { useToast } from "../../hooks/useToast";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";
import { AiMessageContent } from "../../ai/components/AiMessageContent";

export function ProjectsPage() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [techFilter, setTechFilter] = useState("all");

  const [selectedProject, setSelectedProject] = useState(null);
  const [implGuidance, setImplGuidance] = useState("");
  const [implLoading, setImplLoading] = useState(false);

  const [aiIdeas, setAiIdeas] = useState("");
  const [ideasLoading, setIdeasLoading] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentService.getCatalogProjects({ limit: 50 });
      setProjects(extractArray(data, ["projects"]));
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const techOptions = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => (p.technologies || []).forEach((t) => set.add(t)));
    return ["all", ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        p.title?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase());
      const matchesDiff = difficulty === "all" || p.difficulty === difficulty;
      const matchesTech =
        techFilter === "all" || (p.technologies || []).includes(techFilter);
      return matchesSearch && matchesDiff && matchesTech;
    });
  }, [projects, search, difficulty, techFilter]);

  const handleGenerateImplementationGuidance = async (project) => {
    setImplLoading(true);
    setImplGuidance("");
    try {
      const res = await aiService.generateProjectImplementationGuidance({
        projectData: {
          id: project._id,
          title: project.title,
          description: project.description,
          difficulty: project.difficulty,
          technologies: project.technologies || [],
          objectives: project.objectives || []
        }
      });
      setImplGuidance(res.guidance);
    } catch (err) {
      toast.error(err.message || "Could not generate project implementation guidance.");
    } finally {
      setImplLoading(false);
    }
  };

  const handleRecommendWithAi = async () => {
    setIdeasLoading(true);
    try {
      const res = await aiService.recommendProjects({
        preferredTechnologies: techFilter !== "all" ? [techFilter] : []
      });
      setAiIdeas(res.guidance);
    } catch (err) {
      toast.error(err.message || "Failed to generate project recommendations.");
    } finally {
      setIdeasLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Recommendations</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Build high-impact portfolio projects aligned with your target career.
          </p>
        </div>
        <Button variant="ai" loading={ideasLoading} onClick={handleRecommendWithAi}>
          <Sparkles className="w-4 h-4" /> Recommend Projects with AI
        </Button>
      </div>

      {aiIdeas && (
        <Card className="ai-gradient-soft border-violet-200">
          <CardHeader title="AI Project Recommendations" />
          <AiMessageContent content={aiIdeas} />
        </Card>
      )}

      <Card padding="p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Input
            icon={Search}
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            options={[
              { value: "all", label: "All Difficulties" },
              { value: "beginner", label: "Beginner" },
              { value: "intermediate", label: "Intermediate" },
              { value: "advanced", label: "Advanced" }
            ]}
          />
          <Select
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            options={techOptions.map((t) => ({
              value: t,
              label: t === "all" ? "All Technologies" : t
            }))}
          />
        </div>
      </Card>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <Card key={project._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <Badge variant="blue" className="capitalize">
                    {project.difficulty || "intermediate"}
                  </Badge>
                  {project.estimatedDuration && (
                    <span className="text-xs text-[#64748B]">{project.estimatedDuration}</span>
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-900">{project.title}</h3>
                <p className="text-xs text-[#64748B] mt-2 line-clamp-3">
                  {project.shortDescription || project.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(project.technologies || []).slice(0, 4).map((tech) => (
                    <Badge key={tech} variant="slate">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E2E8F0]">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedProject(project);
                    setImplGuidance("");
                  }}
                >
                  View Project Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderGit2}
          title="No published catalog projects loaded"
          description="Catalog project endpoints (/api/projects/published) are not mounted yet. Use 'Recommend Projects with AI' above for personalized project ideas."
          action={
            <Button variant="ai" size="sm" onClick={handleRecommendWithAi} loading={ideasLoading}>
              Recommend Projects with AI
            </Button>
          }
        />
      )}

      {/* Project Details Modal */}
      <Modal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        subtitle={selectedProject?.difficulty ? `Difficulty: ${selectedProject.difficulty}` : undefined}
        maxWidth="max-w-2xl"
      >
        {selectedProject && (
          <div className="space-y-5 text-sm">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                Overview & Problem Statement
              </h4>
              <p className="text-[#334155] leading-relaxed">{selectedProject.description}</p>
            </div>

            {selectedProject.objectives?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                  Objectives
                </h4>
                <ul className="space-y-1.5">
                  {selectedProject.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                  Technology Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedProject.technologies || []).map((t) => (
                    <Badge key={t} variant="blue">{t}</Badge>
                  ))}
                </div>
              </div>
              {selectedProject.githubRepositoryUrl && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Reference Link
                  </h4>
                  <a
                    href={selectedProject.githubRepositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#2563EB] hover:underline inline-flex items-center gap-1"
                  >
                    Repository <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
              <Button
                variant="ai"
                loading={implLoading}
                onClick={() => handleGenerateImplementationGuidance(selectedProject)}
              >
                <Sparkles className="w-4 h-4" /> Generate Implementation Guidance
              </Button>

              {implGuidance && (
                <div className="p-4 rounded-xl ai-gradient-soft border border-violet-200">
                  <AiMessageContent content={implGuidance} />
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

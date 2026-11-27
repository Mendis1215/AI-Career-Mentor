import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  FolderGit2,
  Award,
  Map,
  Sparkles
} from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { extractArray } from "../../utils/formatters";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Skeleton, EmptyState } from "../../components/ui/Feedback";

export function CareerDetailsPage() {
  const { careerId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [career, setCareer] = useState(null);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [aiOverview, setAiOverview] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      studentService.getCatalogCareerById(careerId),
      studentService.getCareerSkillsByCareer(careerId),
      studentService.getProjectsByCareer(careerId),
      studentService.getCertificationsByCareer(careerId),
      studentService.getRoadmapsByCareer(careerId)
    ]).then(([cRes, sRes, pRes, certRes, rRes]) => {
      if (!active) return;
      if (cRes.status === "fulfilled") setCareer(cRes.value?.career || cRes.value);
      if (sRes.status === "fulfilled") setSkills(extractArray(sRes.value, ["careerSkills", "skills"]));
      if (pRes.status === "fulfilled") setProjects(extractArray(pRes.value, ["projects"]));
      if (certRes.status === "fulfilled") setCertifications(extractArray(certRes.value, ["certifications"]));
      if (rRes.status === "fulfilled") setRoadmaps(extractArray(rRes.value, ["roadmaps"]));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [careerId]);

  const handleAiCareerDeepDive = async () => {
    if (!career?.name) return;
    setAiLoading(true);
    try {
      const res = await aiService.generateSpecificCareerGuidance({
        careerTitle: career.name
      });
      setAiOverview(res);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!career) {
    return (
      <EmptyState
        title="Career details unavailable"
        description="This career record could not be loaded (ensure /api/careers/:id is mounted on the backend)."
        action={
          <Link to="/student/careers">
            <Button variant="secondary">Back to Explorer</Button>
          </Link>
        }
      />
    );
  }

  const technicalSkills = skills.filter(
    (item) => (item.skill?.type || item.type) !== "soft"
  );
  const softSkills = skills.filter(
    (item) => (item.skill?.type || item.type) === "soft"
  );

  return (
    <div className="space-y-6">
      <Link
        to="/student/careers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Career Explorer
      </Link>

      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue">{career.category}</Badge>
              {career.level && <Badge variant="slate">{career.level}</Badge>}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{career.name}</h1>
            <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
              {career.description || career.shortDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button variant="ai" loading={aiLoading} onClick={handleAiCareerDeepDive}>
              <Sparkles className="w-4 h-4" /> AI Career Insight
            </Button>
            <Button
              onClick={() =>
                navigate(`/student/skill-gap?careerId=${career._id}&career=${encodeURIComponent(career.name)}`)
              }
            >
              <BarChart3 className="w-4 h-4" /> Analyze My Skill Gap
            </Button>
          </div>
        </div>
      </Card>

      {aiOverview && (
        <Card className="ai-gradient-soft border-violet-200">
          <CardHeader title={`AI Guidance for ${career.name}`} />
          <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {aiOverview.answer}
          </p>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Job Responsibilities" />
          {career.responsibilities?.length ? (
            <ul className="space-y-2 text-sm text-[#334155]">
              {career.responsibilities.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B]">No responsibilities listed yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="Required Skills" subtitle="Technical & Soft Skills" />
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Technical Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {technicalSkills.length ? (
                  technicalSkills.map((item) => (
                    <Badge key={item._id} variant="blue">
                      {item.skill?.name || "Skill"} ({item.requiredLevel})
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#64748B]">None mapped yet</span>
                )}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Soft Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {softSkills.length ? (
                  softSkills.map((item) => (
                    <Badge key={item._id} variant="teal">
                      {item.skill?.name || "Skill"}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#64748B]">None mapped yet</span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader title="Related Projects" />
          <div className="space-y-2.5">
            {projects.length ? (
              projects.map((p) => (
                <div key={p._id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <FolderGit2 className="w-4 h-4 text-[#2563EB]" />
                    {p.title}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">No projects linked yet.</p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Certifications" />
          <div className="space-y-2.5">
            {certifications.length ? (
              certifications.map((c) => (
                <div key={c._id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <Award className="w-4 h-4 text-[#0D9488]" />
                    {c.name}
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{c.provider}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">No certifications linked yet.</p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Learning Roadmaps" />
          <div className="space-y-2.5">
            {roadmaps.length ? (
              roadmaps.map((r) => (
                <Link
                  key={r._id}
                  to={`/student/roadmap?roadmapId=${r._id}`}
                  className="block p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB]"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <Map className="w-4 h-4 text-[#7C3AED]" />
                    {r.title}
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-xs text-[#64748B]">No roadmaps linked yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

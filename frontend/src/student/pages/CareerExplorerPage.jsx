import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Compass, ArrowRight, Sparkles } from "lucide-react";
import { studentService } from "../services/studentService";
import { aiService } from "../../ai/services/aiService";
import { extractArray } from "../../utils/formatters";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";
import { EmptyState, Skeleton } from "../../components/ui/Feedback";
import { BackendNotice } from "../../components/common/BackendNotice";

export function CareerExplorerPage() {
  const [searchParams] = useSearchParams();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");

  const [aiCompareResult, setAiCompareResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadCareers = useCallback(async () => {
    setLoading(true);
    setBackendUnavailable(false);
    try {
      const data = await studentService.getCatalogCareers({ limit: 50 });
      setCareers(extractArray(data, ["careers"]));
    } catch (err) {
      if (err.isNotFound) {
        setBackendUnavailable(true);
      }
      setCareers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCareers();
  }, [loadCareers]);

  const categories = useMemo(() => {
    const set = new Set(careers.map((c) => c.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [careers]);

  const filtered = useMemo(() => {
    return careers.filter((career) => {
      const matchesSearch =
        !search.trim() ||
        career.name?.toLowerCase().includes(search.toLowerCase()) ||
        career.shortDescription?.toLowerCase().includes(search.toLowerCase()) ||
        career.category?.toLowerCase().includes(search.toLowerCase());
      const matchesCat = category === "all" || career.category === category;
      const matchesLevel = level === "all" || career.level === level;
      return matchesSearch && matchesCat && matchesLevel;
    });
  }, [careers, search, category, level]);

  const handleAskAi = async () => {
    setAiLoading(true);
    try {
      const res = await aiService.generateCareerGuidance({
        question: search.trim()
          ? `Which career paths relate to "${search.trim()}" and how do they align with my profile?`
          : "Recommend the best career paths for my current degree, skills, and interests."
      });
      setAiCompareResult(res);
    } catch {
      setAiCompareResult(null);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Career Explorer</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Explore curated career paths, required competencies, and industry expectations.
          </p>
        </div>
        <Button variant="ai" onClick={handleAskAi} loading={aiLoading}>
          <Sparkles className="w-4 h-4" /> AI Career Match
        </Button>
      </div>

      {backendUnavailable && (
        <BackendNotice
          title="Career Catalog Endpoint (/api/careers) Not Mounted"
          message="The Career CMS routes in backend/careerCMS/routes/careerRoutes.js are not mounted in backend/app.js yet. You can still use AI Career Match above via /api/ai/career-guidance."
          onRetry={loadCareers}
        />
      )}

      {aiCompareResult && (
        <Card className="ai-gradient-soft border-violet-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7C3AED] mb-2">
            <Sparkles className="w-4 h-4" /> AI Career Guidance
          </div>
          <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {aiCompareResult.answer}
          </p>
        </Card>
      )}

      {/* Search & Filters */}
      <Card padding="p-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Input
            icon={Search}
            placeholder="Search career titles or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categories.map((c) => ({
              value: c,
              label: c === "all" ? "All Categories" : c
            }))}
          />
          <Select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            options={[
              { value: "all", label: "All Levels" },
              { value: "beginner", label: "Beginner" },
              { value: "intermediate", label: "Intermediate" },
              { value: "advanced", label: "Advanced" },
              { value: "expert", label: "Expert" }
            ]}
          />
        </div>
      </Card>

      {/* Careers Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <Skeleton className="h-5 w-2/3 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-4/5" />
            </Card>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((career) => (
            <Card key={career._id} className="flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge variant="blue">{career.category || "Technology"}</Badge>
                  {career.level && (
                    <Badge variant="slate" className="capitalize">
                      {career.level}
                    </Badge>
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {career.name}
                </h3>
                <p className="text-xs text-[#64748B] mt-2 line-clamp-3 leading-relaxed">
                  {career.shortDescription || career.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs text-[#64748B]">
                  {career.jobDemand ? `Demand: ${career.jobDemand}` : "Explore path"}
                </span>
                <Link to={`/student/careers/${career._id}`}>
                  <Button size="sm" variant="secondary">
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Compass}
          title="No careers found"
          description="Adjust your search or filters, or ask the AI Career Mentor directly for career recommendations."
          action={
            <Link to="/student/mentor">
              <Button variant="ai" size="sm">Ask AI Career Mentor</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}

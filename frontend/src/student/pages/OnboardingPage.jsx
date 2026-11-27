import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Wrench,
  Target,
  Briefcase,
  ClipboardCheck,
  Search
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { studentService } from "../services/studentService";
import { extractArray } from "../../utils/formatters";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select, Textarea } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";

const STEPS = [
  { id: 1, label: "Academic Info", icon: GraduationCap },
  { id: 2, label: "Skills", icon: Wrench },
  { id: 3, label: "Career Interests", icon: Target },
  { id: 4, label: "Professional", icon: Briefcase },
  { id: 5, label: "Review", icon: ClipboardCheck }
];

export function OnboardingPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [skillCatalog, setSkillCatalog] = useState([]);
  const [careerCatalog, setCareerCatalog] = useState([]);
  const [skillSearch, setSkillSearch] = useState("");

  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    university: "",
    degreeProgram: "",
    academicYear: "3",
    graduationYear: String(new Date().getFullYear() + 1),
    selectedSkills: [], // [{ skillId, name, proficiencyLevel }]
    careerGoal: "",
    interestNote: "",
    githubUsername: "",
    linkedinUrl: "",
    certName: "",
    certIssuer: "",
    certIssueDate: "",
    projectTitle: "",
    projectDescription: ""
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      studentService.getCatalogSkills({ limit: 50 }),
      studentService.getCatalogCareers({ limit: 30 })
    ]).then(([skillsRes, careersRes]) => {
      if (!active) return;
      if (skillsRes.status === "fulfilled") {
        setSkillCatalog(extractArray(skillsRes.value, ["skills"]));
      }
      if (careersRes.status === "fulfilled") {
        setCareerCatalog(extractArray(careersRes.value, ["careers"]));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    if (!q) return skillCatalog;
    return skillCatalog.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q)
    );
  }, [skillCatalog, skillSearch]);

  const toggleSkill = (skill) => {
    setForm((prev) => {
      const exists = prev.selectedSkills.find((s) => s.skillId === skill._id);
      if (exists) {
        return {
          ...prev,
          selectedSkills: prev.selectedSkills.filter((s) => s.skillId !== skill._id)
        };
      }
      return {
        ...prev,
        selectedSkills: [
          ...prev.selectedSkills,
          { skillId: skill._id, name: skill.name, proficiencyLevel: "beginner" }
        ]
      };
    });
  };

  const updateSkillLevel = (skillId, proficiencyLevel) => {
    setForm((prev) => ({
      ...prev,
      selectedSkills: prev.selectedSkills.map((s) =>
        s.skillId === skillId ? { ...s, proficiencyLevel } : s
      )
    }));
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      const profilePayload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        university: form.university.trim(),
        degreeProgram: form.degreeProgram.trim(),
        academicYear: form.academicYear,
        graduationYear: Number(form.graduationYear) || undefined,
        careerGoal: form.careerGoal.trim() || undefined,
        bio: form.interestNote.trim() || undefined
      };

      try {
        await studentService.createProfile(profilePayload);
      } catch (err) {
        if (err.status === 409) {
          await studentService.updateProfile(profilePayload);
        } else {
          throw err;
        }
      }

      // Optional additions (best effort)
      for (const s of form.selectedSkills) {
        await studentService.addSkill({
          skillId: s.skillId,
          proficiencyLevel: s.proficiencyLevel
        });
      }

      if (form.githubUsername.trim()) {
        await studentService.connectGitHub({
          githubUsername: form.githubUsername.trim()
        });
      }

      if (form.certName.trim() && form.certIssuer.trim() && form.certIssueDate) {
        await studentService.addCertification({
          certificationName: form.certName.trim(),
          issuingOrganization: form.certIssuer.trim(),
          issueDate: form.certIssueDate
        });
      }

      if (form.projectTitle.trim() && form.projectDescription.trim()) {
        await studentService.addProject({
          title: form.projectTitle.trim(),
          description: form.projectDescription.trim()
        });
      }

      toast.success("Onboarding complete! Welcome to your career dashboard.");
      navigate("/student/dashboard");
    } catch (err) {
      if (err.isNotFound) {
        toast.warning(
          "Student profile API routes are not mounted on the backend yet. Redirecting to dashboard."
        );
        navigate("/student/dashboard");
      } else {
        toast.error(err.message || "Unable to save onboarding profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const canAdvanceStep1 =
    form.firstName.trim().length >= 2 &&
    form.lastName.trim().length >= 2 &&
    form.university.trim().length > 0 &&
    form.degreeProgram.trim().length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Onboarding</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Personalize your career mentor experience in 5 quick steps.
        </p>
      </div>

      {/* Stepper */}
      <Card padding="p-4">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const done = step > item.id;
            const active = step === item.id;
            return (
              <div key={item.id} className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : done
                        ? "bg-teal-50 text-[#0D9488]"
                        : "bg-slate-100 text-[#64748B]"
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div className="hidden sm:block w-6 h-[1px] bg-[#E2E8F0]" />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card padding="p-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 1 — Academic Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
              />
              <Input
                label="Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
              />
              <Input
                label="University"
                placeholder="e.g. SLIIT"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
                required
              />
              <Input
                label="Degree Program"
                placeholder="e.g. BSc (Hons) in Information Technology"
                value={form.degreeProgram}
                onChange={(e) => setForm({ ...form, degreeProgram: e.target.value })}
                required
              />
              <Select
                label="Academic Year"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                options={[
                  { value: "1", label: "Year 1" },
                  { value: "2", label: "Year 2" },
                  { value: "3", label: "Year 3" },
                  { value: "4", label: "Year 4" }
                ]}
              />
              <Input
                type="number"
                label="Expected Graduation Year"
                min={2024}
                max={2035}
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Step 2 — Skills</h2>
                <p className="text-xs text-[#64748B]">
                  Search published skills and choose your proficiency level (optional).
                </p>
              </div>
              <Badge variant="blue">{form.selectedSkills.length} selected</Badge>
            </div>

            <Input
              icon={Search}
              placeholder="Search skills..."
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
            />

            {filteredSkills.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {filteredSkills.map((skill) => {
                  const selected = form.selectedSkills.find((s) => s.skillId === skill._id);
                  return (
                    <div
                      key={skill._id}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        selected
                          ? "border-[#2563EB] bg-blue-50/50"
                          : "border-[#E2E8F0] hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className="text-sm font-medium text-slate-900 text-left flex-1"
                        >
                          {skill.name}
                        </button>
                        {selected && (
                          <select
                            value={selected.proficiencyLevel}
                            onChange={(e) => updateSkillLevel(skill._id, e.target.value)}
                            className="text-xs border border-[#E2E8F0] rounded-md px-2 py-1 bg-white"
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] py-6 text-center bg-slate-50 rounded-xl border border-[#E2E8F0]">
                No published skills returned from the catalog API yet. You can skip this step and add skills later in My Profile.
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 3 — Career Interests</h2>
            <Input
              label="Target Career"
              placeholder="e.g. Data Scientist, Full Stack Engineer"
              value={form.careerGoal}
              onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
              list="career-suggestions"
            />
            <datalist id="career-suggestions">
              {careerCatalog.map((c) => (
                <option key={c._id} value={c.name} />
              ))}
            </datalist>
            <Textarea
              label="Career Goals & Interests"
              placeholder="Describe the domains, technologies, or internship roles you are aiming for..."
              value={form.interestNote}
              onChange={(e) => setForm({ ...form, interestNote: e.target.value })}
              rows={4}
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Step 4 — Professional Profile (Optional)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Skip any fields you want to add later.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="GitHub Username"
                placeholder="e.g. octocat"
                value={form.githubUsername}
                onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
              />
              <Input
                label="LinkedIn URL (reference)"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                hint="Note: StudentProfile schema currently persists GitHub & bio; LinkedIn URL is preview-only."
              />
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Add a Certification</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <Input
                  label="Name"
                  placeholder="AWS Cloud Practitioner"
                  value={form.certName}
                  onChange={(e) => setForm({ ...form, certName: e.target.value })}
                />
                <Input
                  label="Issuer"
                  placeholder="Amazon Web Services"
                  value={form.certIssuer}
                  onChange={(e) => setForm({ ...form, certIssuer: e.target.value })}
                />
                <Input
                  type="date"
                  label="Issue Date"
                  value={form.certIssueDate}
                  onChange={(e) => setForm({ ...form, certIssueDate: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Add a Project</h3>
              <Input
                label="Project Title"
                placeholder="Student Grade Analytics Dashboard"
                value={form.projectTitle}
                onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
              />
              <Textarea
                label="Description"
                placeholder="Briefly describe what you built and which tools you used..."
                value={form.projectDescription}
                onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
                rows={2}
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 5 — Profile Review</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
              <div>
                <p className="text-xs text-[#64748B]">Full Name</p>
                <p className="font-medium text-slate-900">
                  {form.firstName} {form.lastName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">University & Degree</p>
                <p className="font-medium text-slate-900">
                  {form.university || "—"} — {form.degreeProgram || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Academic Year / Graduation</p>
                <p className="font-medium text-slate-900">
                  Year {form.academicYear} (Class of {form.graduationYear})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Target Career</p>
                <p className="font-medium text-slate-900">{form.careerGoal || "Not specified"}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Skills Selected</p>
                <p className="font-medium text-slate-900">{form.selectedSkills.length} skills</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">GitHub Username</p>
                <p className="font-medium text-slate-900">{form.githubUsername || "Skipped"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-[#E2E8F0]">
          <Button
            variant="secondary"
            disabled={step === 1 || saving}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>

          <div className="flex items-center gap-2">
            {step < 5 ? (
              <>
                {step >= 2 && step <= 4 && (
                  <Button variant="ghost" onClick={() => setStep((s) => s + 1)}>
                    Skip
                  </Button>
                )}
                <Button
                  disabled={step === 1 && !canAdvanceStep1}
                  onClick={() => setStep((s) => Math.min(5, s + 1))}
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Button variant="teal" loading={saving} onClick={handleComplete}>
                Complete Setup <Check className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

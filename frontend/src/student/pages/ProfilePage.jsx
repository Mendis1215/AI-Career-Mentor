import { useCallback, useEffect, useState } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { studentService } from "../services/studentService";
import { extractArray } from "../../utils/formatters";
import { Card, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Textarea } from "../../components/ui/FormControls";
import { Badge } from "../../components/ui/Badge";

export function ProfilePage() {
  const { user } = useAuth();
  const toast = useToast();

  const [saving, setSaving] = useState(false);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);

  const [profile, setProfile] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    university: "",
    degreeProgram: "",
    academicYear: "",
    graduationYear: "",
    careerGoal: "",
    location: "",
    bio: ""
  });

  const loadAll = useCallback(async () => {
    const [pRes, sRes, iRes, projRes, certRes] = await Promise.allSettled([
      studentService.getProfile(),
      studentService.getSkills(),
      studentService.getInterests(),
      studentService.getProjects(),
      studentService.getCertifications()
    ]);

    if (pRes.status === "fulfilled" && pRes.value) {
      setProfile((prev) => ({
        ...prev,
        ...pRes.value,
        academicYear: pRes.value.academicYear ? String(pRes.value.academicYear) : "",
        graduationYear: pRes.value.graduationYear ? String(pRes.value.graduationYear) : ""
      }));
    }
    if (sRes.status === "fulfilled") setSkills(extractArray(sRes.value, ["skills"]));
    if (iRes.status === "fulfilled") setInterests(extractArray(iRes.value, ["interests"]));
    if (projRes.status === "fulfilled") setProjects(extractArray(projRes.value, ["projects"]));
    if (certRes.status === "fulfilled") setCertifications(extractArray(certRes.value, ["certifications"]));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        university: profile.university,
        degreeProgram: profile.degreeProgram,
        academicYear: profile.academicYear || undefined,
        graduationYear: profile.graduationYear ? Number(profile.graduationYear) : undefined,
        careerGoal: profile.careerGoal || undefined,
        location: profile.location || undefined,
        bio: profile.bio || undefined
      };
      try {
        await studentService.updateProfile(payload);
      } catch (err) {
        if (err.status === 404) {
          await studentService.createProfile(payload);
        } else {
          throw err;
        }
      }
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage your personal, academic, and portfolio details used by the AI Career Mentor.
        </p>
      </div>

      <Card>
        <CardHeader title="Personal & Academic Information" />
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={profile.firstName}
              onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={profile.lastName}
              onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
              required
            />
            <Input
              label="University"
              value={profile.university}
              onChange={(e) => setProfile({ ...profile, university: e.target.value })}
            />
            <Input
              label="Degree Program"
              value={profile.degreeProgram}
              onChange={(e) => setProfile({ ...profile, degreeProgram: e.target.value })}
            />
            <Input
              label="Academic Year"
              value={profile.academicYear}
              onChange={(e) => setProfile({ ...profile, academicYear: e.target.value })}
            />
            <Input
              type="number"
              label="Expected Graduation Year"
              value={profile.graduationYear}
              onChange={(e) => setProfile({ ...profile, graduationYear: e.target.value })}
            />
            <Input
              label="Target Career Goal"
              value={profile.careerGoal}
              onChange={(e) => setProfile({ ...profile, careerGoal: e.target.value })}
            />
            <Input
              label="Location"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            />
          </div>
          <Textarea
            label="Bio & Career Summary"
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            rows={3}
          />
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" /> Save Profile
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="My Skills" subtitle={`${skills.length} recorded`} />
          {skills.length ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <Badge key={s._id} variant="blue" className="gap-1.5">
                  {s.skillId?.name || s.name} ({s.proficiencyLevel})
                  <button
                    type="button"
                    onClick={() => studentService.deleteSkill(s._id).then(loadAll)}
                    className="hover:text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">No skills recorded yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="Career Interests" subtitle={`${interests.length} recorded`} />
          {interests.length ? (
            <div className="flex flex-wrap gap-2">
              {interests.map((i) => (
                <Badge key={i._id} variant="teal">
                  {i.interestName || i.interestType}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">No interests recorded yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="My Projects" subtitle={`${projects.length} recorded`} />
          {projects.length ? (
            <ul className="space-y-2 text-xs text-slate-800">
              {projects.map((p) => (
                <li key={p._id} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="font-semibold">{p.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B]">No projects recorded yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="My Certifications" subtitle={`${certifications.length} recorded`} />
          {certifications.length ? (
            <ul className="space-y-2 text-xs text-slate-800">
              {certifications.map((c) => (
                <li key={c._id} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="font-semibold">{c.certificationName}</span> — {c.issuingOrganization}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B]">No certifications recorded yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/FormControls";

export function RegisterPage() {
  const { register, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    const parts = form.fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2 || parts[0].length < 2 || parts.slice(1).join(" ").length < 2) {
      next.fullName =
        "Please enter your full name (first and last name, at least 2 characters each).";
    }
    if (!form.email.trim()) {
      next.email = "Email address is required.";
    }
    if (form.password.length < 8) {
      next.password = "Password must contain at least 8 characters.";
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    const parts = form.fullName.trim().split(/\s+/);
    const firstName = parts[0];
    const lastName = parts.slice(1).join(" ");

    setSubmitting(true);
    try {
      await register({
        firstName,
        lastName,
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword
      });

      // Automatically log in to obtain JWT and proceed to onboarding
      await login({
        email: form.email.trim(),
        password: form.password,
        remember: true
      });

      toast.success("Account created! Let's set up your academic profile.");
      navigate("/student/onboarding", { replace: true });
    } catch (err) {
      if (Array.isArray(err.errors)) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setErrors(mapped);
      }
      setServerError(err.message || "Registration failed. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-card p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Create your student account</h2>
        <p className="text-sm text-[#64748B] mt-1">
          Start tracking your skills, career readiness, and AI-guided roadmaps.
        </p>
      </div>

      {serverError && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="reg-fullname"
          label="Full name"
          icon={User}
          placeholder="e.g. Ayesha Perera"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          error={errors.fullName || errors.firstName || errors.lastName}
          required
        />

        <Input
          id="reg-email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="ayesha@university.edu"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
          required
        />

        <Input
          id="reg-password"
          type="password"
          label="Password"
          icon={Lock}
          placeholder="Minimum 8 characters"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={errors.password}
          required
        />

        <Input
          id="reg-confirm"
          type="password"
          label="Confirm password"
          icon={Lock}
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          error={errors.confirmPassword}
          required
        />

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Create Account <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <p className="text-xs text-center text-[#64748B] mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-[#2563EB] font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

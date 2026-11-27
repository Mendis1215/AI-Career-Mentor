export const USER_ROLES = {
  STUDENT: "student",
  ADMIN: "admin"
};

export const PROFICIENCY_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" }
];

export const SKILL_TYPES = ["technical", "soft", "tool", "domain"];

export const RESOURCE_TYPES = [
  { value: "course", label: "Courses" },
  { value: "tutorial", label: "YouTube & Tutorials" },
  { value: "documentation", label: "Documentation" },
  { value: "video", label: "Videos" },
  { value: "book", label: "Books" },
  { value: "article", label: "Articles" },
  { value: "project", label: "Projects" },
  { value: "website", label: "Practice Platforms" }
];

export const KNOWLEDGE_CATEGORIES = [
  "career",
  "skill",
  "roadmap",
  "project",
  "certification",
  "general"
];

export const READINESS_WEIGHTS = [
  { key: "skills", label: "Skills", weight: 40, color: "#2563EB" },
  { key: "projects", label: "Projects", weight: 20, color: "#7C3AED" },
  { key: "certifications", label: "Certifications", weight: 10, color: "#0D9488" },
  { key: "github", label: "GitHub", weight: 10, color: "#0F172A" },
  { key: "progress", label: "Learning Progress", weight: 10, color: "#0284C7" },
  { key: "profile", label: "Profile Completion", weight: 10, color: "#64748B" }
];

export const AI_SUGGESTED_PROMPTS = [
  "What career is suitable for my degree?",
  "How can I become a Data Scientist?",
  "What skills should I improve?",
  "Suggest projects for my career.",
  "How can I improve my GitHub profile?"
];

export const AI_WELCOME_MESSAGE =
  "Hello! I'm your AI Career Mentor. I can help you understand career paths, improve your skills and prepare for internships.";

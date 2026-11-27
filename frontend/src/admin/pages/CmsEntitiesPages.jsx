import { adminCmsService } from "../services/adminCmsService";
import { ResourceManagerPage } from "../components/ResourceManagerPage";

export function CareersAdminPage() {
  return (
    <ResourceManagerPage
      title="Careers"
      subtitle="Create, edit, publish, and organize career paths."
      service={adminCmsService.careers}
      dataKey="careers"
      columns={[
        { key: "name", label: "Title" },
        { key: "category", label: "Category" },
        { key: "level", label: "Level" },
        { key: "jobDemand", label: "Demand" }
      ]}
      fields={[
        { name: "name", label: "Career Title", required: true },
        { name: "category", label: "Category", required: true, placeholder: "Data & AI" },
        {
          name: "level",
          label: "Level",
          type: "select",
          defaultValue: "beginner",
          options: ["beginner", "intermediate", "advanced", "expert"]
        },
        { name: "shortDescription", label: "Short Description", required: true },
        { name: "description", label: "Full Description", type: "textarea", required: true },
        {
          name: "responsibilities",
          label: "Responsibilities (comma-separated)",
          type: "csv",
          placeholder: "Build ML models, Clean datasets"
        }
      ]}
    />
  );
}

export function SkillsAdminPage() {
  return (
    <ResourceManagerPage
      title="Skills"
      subtitle="Manage technical, soft, tool, and domain skills."
      service={adminCmsService.skills}
      dataKey="skills"
      columns={[
        { key: "name", label: "Skill Name" },
        { key: "category", label: "Category" },
        { key: "type", label: "Type" }
      ]}
      fields={[
        { name: "name", label: "Skill Name", required: true },
        { name: "category", label: "Category", required: true, placeholder: "Programming" },
        {
          name: "type",
          label: "Skill Type",
          type: "select",
          defaultValue: "technical",
          options: ["technical", "soft", "tool", "domain"]
        },
        { name: "description", label: "Description", type: "textarea", required: true }
      ]}
    />
  );
}

export function CareerSkillsAdminPage() {
  return (
    <ResourceManagerPage
      title="Career-Skill Mapping"
      subtitle="Assign required skills, proficiency levels, and weights to careers."
      service={adminCmsService.careerSkills}
      dataKey="careerSkills"
      supportsPublishing={false}
      columns={[
        {
          key: "career",
          label: "Career",
          render: (item) => item.career?.name || item.career || "—"
        },
        {
          key: "skill",
          label: "Skill",
          render: (item) => item.skill?.name || item.skill || "—"
        },
        { key: "requiredLevel", label: "Required Proficiency" },
        { key: "importance", label: "Importance" },
        { key: "weight", label: "Weight" }
      ]}
      fields={[
        { name: "career", label: "Career ID (ObjectId)", required: true },
        { name: "skill", label: "Skill ID (ObjectId)", required: true },
        {
          name: "requiredLevel",
          label: "Required Proficiency",
          type: "select",
          defaultValue: "intermediate",
          options: ["beginner", "intermediate", "advanced", "expert"]
        },
        {
          name: "importance",
          label: "Importance",
          type: "select",
          defaultValue: "high",
          options: ["low", "medium", "high", "critical"]
        },
        { name: "weight", label: "Weight (0–100)", type: "number", defaultValue: 10 }
      ]}
    />
  );
}

export function RoadmapsAdminPage() {
  return (
    <ResourceManagerPage
      title="Roadmaps"
      subtitle="Create and publish career learning roadmaps."
      service={adminCmsService.roadmaps}
      dataKey="roadmaps"
      columns={[
        { key: "title", label: "Roadmap Title" },
        {
          key: "career",
          label: "Career",
          render: (item) => item.career?.name || item.career || "—"
        },
        { key: "difficulty", label: "Difficulty" },
        { key: "estimatedDuration", label: "Duration" }
      ]}
      fields={[
        { name: "career", label: "Career ID (ObjectId)", required: true },
        { name: "title", label: "Roadmap Title", required: true },
        {
          name: "difficulty",
          label: "Difficulty",
          type: "select",
          defaultValue: "beginner",
          options: ["beginner", "intermediate", "advanced"]
        },
        { name: "estimatedDuration", label: "Estimated Duration", placeholder: "12 weeks" },
        { name: "description", label: "Description", type: "textarea", required: true }
      ]}
    />
  );
}

export function RoadmapStagesAdminPage() {
  return (
    <ResourceManagerPage
      title="Roadmap Stages"
      subtitle="Organize ordered learning stages, tasks, and objectives."
      service={adminCmsService.roadmapStages}
      dataKey="stages"
      columns={[
        { key: "stageNumber", label: "#" },
        { key: "title", label: "Stage Title" },
        {
          key: "roadmap",
          label: "Roadmap",
          render: (item) => item.roadmap?.title || item.roadmap || "—"
        },
        { key: "difficulty", label: "Difficulty" }
      ]}
      fields={[
        { name: "roadmap", label: "Roadmap ID (ObjectId)", required: true },
        { name: "stageNumber", label: "Stage Number", type: "number", required: true, defaultValue: 1 },
        { name: "title", label: "Stage Title", required: true },
        { name: "description", label: "Description", type: "textarea", required: true },
        {
          name: "learningObjectives",
          label: "Learning Objectives (comma-separated)",
          type: "csv"
        }
      ]}
    />
  );
}

export function ProjectsAdminPage() {
  return (
    <ResourceManagerPage
      title="Projects"
      subtitle="Manage recommended portfolio projects and required technologies."
      service={adminCmsService.projects}
      dataKey="projects"
      columns={[
        { key: "title", label: "Project Name" },
        { key: "difficulty", label: "Difficulty" },
        {
          key: "technologies",
          label: "Technologies",
          render: (item) =>
            Array.isArray(item.technologies) ? item.technologies.join(", ") : "—"
        }
      ]}
      fields={[
        { name: "title", label: "Project Name", required: true },
        { name: "shortDescription", label: "Short Description", required: true },
        { name: "description", label: "Full Description", type: "textarea", required: true },
        {
          name: "difficulty",
          label: "Difficulty",
          type: "select",
          defaultValue: "intermediate",
          options: ["beginner", "intermediate", "advanced"]
        },
        { name: "technologies", label: "Technologies (comma-separated)", type: "csv" },
        { name: "objectives", label: "Objectives (comma-separated)", type: "csv" }
      ]}
    />
  );
}

export function CertificationsAdminPage() {
  return (
    <ResourceManagerPage
      title="Certifications"
      subtitle="Manage recommended industry certifications."
      service={adminCmsService.certifications}
      dataKey="certifications"
      columns={[
        { key: "name", label: "Title" },
        { key: "provider", label: "Provider" },
        { key: "level", label: "Level" }
      ]}
      fields={[
        { name: "name", label: "Certification Title", required: true },
        { name: "provider", label: "Provider", required: true },
        {
          name: "level",
          label: "Level",
          type: "select",
          defaultValue: "beginner",
          options: ["beginner", "intermediate", "advanced", "expert"]
        },
        { name: "certificationUrl", label: "Official URL" },
        { name: "description", label: "Description", type: "textarea", required: true }
      ]}
    />
  );
}

export function ResourcesAdminPage() {
  return (
    <ResourceManagerPage
      title="Learning Resources"
      subtitle="Manage courses, tutorials, documentation, and practice platforms."
      service={adminCmsService.resources}
      dataKey="resources"
      columns={[
        { key: "title", label: "Title" },
        { key: "type", label: "Type" },
        { key: "provider", label: "Provider" },
        { key: "pricing", label: "Pricing" }
      ]}
      fields={[
        { name: "title", label: "Resource Title", required: true },
        {
          name: "type",
          label: "Type",
          type: "select",
          defaultValue: "course",
          options: [
            "course",
            "tutorial",
            "documentation",
            "video",
            "book",
            "article",
            "project",
            "website"
          ]
        },
        { name: "provider", label: "Provider", required: true },
        { name: "resourceUrl", label: "Resource URL", required: true },
        {
          name: "pricing",
          label: "Pricing",
          type: "select",
          defaultValue: "free",
          options: ["free", "paid", "freemium"]
        },
        { name: "description", label: "Description", type: "textarea", required: true }
      ]}
    />
  );
}

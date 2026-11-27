import api, { unwrap } from "../../services/api";

export const studentService = {
  // Profile (/api/student/profile)
  async getProfile() {
    const res = await api.get("/student/profile");
    return unwrap(res);
  },
  async createProfile(payload) {
    const res = await api.post("/student/profile", payload);
    return unwrap(res);
  },
  async updateProfile(payload) {
    const res = await api.put("/student/profile", payload);
    return unwrap(res);
  },
  async deleteProfile() {
    const res = await api.delete("/student/profile");
    return unwrap(res);
  },

  // Skills (/api/student/skills)
  async getSkills() {
    const res = await api.get("/student/skills");
    return unwrap(res);
  },
  async addSkill(payload) {
    const res = await api.post("/student/skills", payload);
    return unwrap(res);
  },
  async updateSkill(skillId, payload) {
    const res = await api.put(`/student/skills/${skillId}`, payload);
    return unwrap(res);
  },
  async deleteSkill(skillId) {
    const res = await api.delete(`/student/skills/${skillId}`);
    return unwrap(res);
  },

  // Interests (/api/student/interests)
  async getInterests() {
    const res = await api.get("/student/interests");
    return unwrap(res);
  },
  async addInterest(payload) {
    const res = await api.post("/student/interests", payload);
    return unwrap(res);
  },
  async updateInterest(interestId, payload) {
    const res = await api.put(`/student/interests/${interestId}`, payload);
    return unwrap(res);
  },
  async deleteInterest(interestId) {
    const res = await api.delete(`/student/interests/${interestId}`);
    return unwrap(res);
  },

  // Certifications (/api/student/certifications)
  async getCertifications() {
    const res = await api.get("/student/certifications");
    return unwrap(res);
  },
  async addCertification(payload) {
    const res = await api.post("/student/certifications", payload);
    return unwrap(res);
  },
  async updateCertification(certificationId, payload) {
    const res = await api.put(`/student/certifications/${certificationId}`, payload);
    return unwrap(res);
  },
  async deleteCertification(certificationId) {
    const res = await api.delete(`/student/certifications/${certificationId}`);
    return unwrap(res);
  },

  // Projects (/api/student/projects)
  async getProjects() {
    const res = await api.get("/student/projects");
    return unwrap(res);
  },
  async addProject(payload) {
    const res = await api.post("/student/projects", payload);
    return unwrap(res);
  },
  async updateProject(projectId, payload) {
    const res = await api.put(`/student/projects/${projectId}`, payload);
    return unwrap(res);
  },
  async deleteProject(projectId) {
    const res = await api.delete(`/student/projects/${projectId}`);
    return unwrap(res);
  },

  // GitHub (/api/student/github)
  async getGitHubProfile() {
    const res = await api.get("/student/github");
    return unwrap(res);
  },
  async connectGitHub(payload) {
    const res = await api.post("/student/github/connect", payload);
    return unwrap(res);
  },
  async updateGitHub(payload) {
    const res = await api.put("/student/github", payload);
    return unwrap(res);
  },
  async analyzeGitHub(payload) {
    const res = await api.post("/student/github/analyze", payload);
    return unwrap(res);
  },
  async disconnectGitHub() {
    const res = await api.delete("/student/github");
    return unwrap(res);
  },

  // Student Careers & Skill Gap (/api/student/careers)
  async getStudentCareers() {
    const res = await api.get("/student/careers");
    return unwrap(res);
  },
  async getCareerRecommendations() {
    const res = await api.get("/student/careers/recommendations");
    return unwrap(res);
  },
  async getStudentSkillGap() {
    const res = await api.get("/student/careers/skill-gap");
    return unwrap(res);
  },

  // Student Roadmap (/api/student/roadmap)
  async getStudentRoadmap() {
    const res = await api.get("/student/roadmap");
    return unwrap(res);
  },
  async getRoadmapProgress() {
    const res = await api.get("/student/roadmap/progress");
    return unwrap(res);
  },
  async updateRoadmapProgress(payload) {
    const res = await api.put("/student/roadmap/progress", payload);
    return unwrap(res);
  },
  async generateRoadmap(payload = {}) {
    const res = await api.post("/student/roadmap/generate", payload);
    return unwrap(res);
  },

  // Public Career CMS catalogs consumed by Student Explorer pages
  async getCatalogCareers(params = {}) {
    const res = await api.get("/careers", { params });
    return unwrap(res);
  },
  async getCatalogCareerById(id) {
    const res = await api.get(`/careers/${id}`);
    return unwrap(res);
  },
  async getCatalogSkills(params = {}) {
    const res = await api.get("/skills/published", { params });
    return unwrap(res);
  },
  async getCareerSkillsByCareer(careerId) {
    const res = await api.get(`/career-skills/career/${careerId}`);
    return unwrap(res);
  },
  async getCatalogRoadmaps(params = {}) {
    const res = await api.get("/roadmaps/published", { params });
    return unwrap(res);
  },
  async getRoadmapsByCareer(careerId) {
    const res = await api.get(`/roadmaps/career/${careerId}`);
    return unwrap(res);
  },
  async getRoadmapStages(roadmapId) {
    const res = await api.get(`/roadmap-stages/roadmap/${roadmapId}`);
    return unwrap(res);
  },
  async getCatalogProjects(params = {}) {
    const res = await api.get("/projects/published", { params });
    return unwrap(res);
  },
  async getProjectsByCareer(careerId) {
    const res = await api.get(`/projects/career/${careerId}`);
    return unwrap(res);
  },
  async getCatalogCertifications(params = {}) {
    const res = await api.get("/certifications/published", { params });
    return unwrap(res);
  },
  async getCertificationsByCareer(careerId) {
    const res = await api.get(`/certifications/career/${careerId}`);
    return unwrap(res);
  },
  async getCatalogResources(params = {}) {
    const res = await api.get("/resources/published", { params });
    return unwrap(res);
  }
};

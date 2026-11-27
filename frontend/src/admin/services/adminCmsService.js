import api, { unwrap } from "../../services/api";

const createEntityApi = (basePath) => ({
  async list(params = {}) {
    const res = await api.get(basePath, { params });
    return unwrap(res);
  },
  async getById(id) {
    const res = await api.get(`${basePath}/${id}`);
    return unwrap(res);
  },
  async create(payload) {
    const res = await api.post(basePath, payload);
    return unwrap(res);
  },
  async update(id, payload) {
    const res = await api.put(`${basePath}/${id}`, payload);
    return unwrap(res);
  },
  async remove(id) {
    const res = await api.delete(`${basePath}/${id}`);
    return unwrap(res);
  },
  async publish(id) {
    const res = await api.patch(`${basePath}/${id}/publish`);
    return unwrap(res);
  },
  async unpublish(id) {
    const res = await api.patch(`${basePath}/${id}/unpublish`);
    return unwrap(res);
  },
  async archive(id) {
    const res = await api.patch(`${basePath}/${id}/archive`);
    return unwrap(res);
  },
  async restore(id) {
    const res = await api.patch(`${basePath}/${id}/restore`);
    return unwrap(res);
  }
});

export const adminCmsService = {
  // Dashboard (/api/dashboard)
  async getDashboardOverview() {
    const res = await api.get("/dashboard");
    return unwrap(res);
  },
  async getDashboardStatistics() {
    const res = await api.get("/dashboard/statistics");
    return unwrap(res);
  },
  async getRecentActivity(limit = 10) {
    const res = await api.get("/dashboard/recent-activity", { params: { limit } });
    return unwrap(res);
  },

  // Entities
  careers: createEntityApi("/careers"),
  skills: createEntityApi("/skills"),
  careerSkills: createEntityApi("/career-skills"),
  roadmaps: createEntityApi("/roadmaps"),
  roadmapStages: {
    ...createEntityApi("/roadmap-stages"),
    async getByRoadmap(roadmapId) {
      const res = await api.get(`/roadmap-stages/roadmap/${roadmapId}`);
      return unwrap(res);
    },
    async updateOrder(id, order) {
      const res = await api.patch(`/roadmap-stages/${id}/order`, { order });
      return unwrap(res);
    }
  },
  projects: createEntityApi("/projects"),
  certifications: createEntityApi("/certifications"),
  resources: createEntityApi("/resources"),
  knowledge: {
    ...createEntityApi("/knowledge"),
    async getReadyForIndexing(params = {}) {
      const res = await api.get("/knowledge/ready-for-indexing", { params });
      return unwrap(res);
    },
    async markIndexed(id) {
      const res = await api.patch(`/knowledge/${id}/index`);
      return unwrap(res);
    },
    async markNotIndexed(id) {
      const res = await api.patch(`/knowledge/${id}/unindex`);
      return unwrap(res);
    }
  },

  // Audit Logs (/api/audit-logs)
  async getAuditLogs(params = {}) {
    const res = await api.get("/audit-logs", { params });
    return unwrap(res);
  },
  async getAuditStatistics() {
    const res = await api.get("/audit-logs/statistics");
    return unwrap(res);
  }
};

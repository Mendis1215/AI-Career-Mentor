import api, { unwrap } from "../../services/api";

export const aiService = {
  // Chat
  async checkAvailability() {
    const res = await api.get("/ai/chat/availability");
    return unwrap(res);
  },

  async sendMessage({ message, conversationId = null }) {
    const res = await api.post("/ai/chat/message", { message, conversationId });
    return unwrap(res);
  },

  async previewMessage({ message, conversationId = null }) {
    const res = await api.post("/ai/chat/preview", { message, conversationId });
    return unwrap(res);
  },

  async createChat({ title = null } = {}) {
    const res = await api.post("/ai/chat/conversations", { title });
    return unwrap(res);
  },

  async getChatDetails(conversationId, limit = 50) {
    const res = await api.get(`/ai/chat/${conversationId}`, { params: { limit } });
    return unwrap(res);
  },

  async getChatHistory(conversationId, limit = 50) {
    const res = await api.get(`/ai/chat/${conversationId}/history`, { params: { limit } });
    return unwrap(res);
  },

  async clearChat(conversationId) {
    const res = await api.delete(`/ai/chat/${conversationId}/messages`);
    return unwrap(res);
  },

  async deleteChat(conversationId) {
    const res = await api.delete(`/ai/chat/${conversationId}`);
    return unwrap(res);
  },

  // Conversations
  async getConversations(params = {}) {
    const res = await api.get("/ai/conversations", { params });
    return unwrap(res);
  },

  async createConversation(payload = {}) {
    const res = await api.post("/ai/conversations", payload);
    return unwrap(res);
  },

  async getConversationDetails(conversationId, limit = 50) {
    const res = await api.get(`/ai/conversations/${conversationId}/details`, {
      params: { limit }
    });
    return unwrap(res);
  },

  async updateConversation(conversationId, payload) {
    const res = await api.patch(`/ai/conversations/${conversationId}`, payload);
    return unwrap(res);
  },

  async deleteConversation(conversationId) {
    const res = await api.delete(`/ai/conversations/${conversationId}`);
    return unwrap(res);
  },

  // Career Guidance
  async generateCareerGuidance({ question, limit = 5, additionalInstructions = "" }) {
    const res = await api.post("/ai/career-guidance", {
      question,
      limit,
      additionalInstructions
    });
    return unwrap(res);
  },

  async generateSpecificCareerGuidance({ careerTitle, question, limit = 5 }) {
    const res = await api.post("/ai/career-guidance/specific", {
      careerTitle,
      question,
      limit
    });
    return unwrap(res);
  },

  async compareCareers({ careers, question = "", limit = 5 }) {
    const res = await api.post("/ai/career-guidance/compare", {
      careers,
      question,
      limit
    });
    return unwrap(res);
  },

  // Roadmap Guidance
  async generateRoadmapGuidance({
    question,
    roadmapTitle = null,
    roadmapId = null,
    limit = 5
  }) {
    const res = await api.post("/ai/roadmap-guidance", {
      question,
      roadmapTitle,
      roadmapId,
      limit
    });
    return unwrap(res);
  },

  async generateRoadmapStageGuidance({
    roadmapTitle,
    stageTitle,
    question,
    roadmapId = null,
    stageId = null,
    limit = 5
  }) {
    const res = await api.post("/ai/roadmap-guidance/stage", {
      roadmapTitle,
      stageTitle,
      question,
      roadmapId,
      stageId,
      limit
    });
    return unwrap(res);
  },

  // Skill Gap Explanation
  async explainSkillGap({
    question,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    limit = 5
  }) {
    const res = await api.post("/ai/skill-gap/explain", {
      question,
      careerId,
      careerTitle,
      skillGapAnalysis,
      limit
    });
    return unwrap(res);
  },

  async explainSpecificSkillGap({
    skillName,
    question = null,
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    limit = 5
  }) {
    const res = await api.post("/ai/skill-gap/explain-skill", {
      skillName,
      question,
      careerId,
      careerTitle,
      skillGapAnalysis,
      limit
    });
    return unwrap(res);
  },

  async getSkillLearningPriorities({
    careerId = null,
    careerTitle = null,
    skillGapAnalysis = null,
    question,
    limit = 5
  }) {
    const res = await api.post("/ai/skill-gap/priorities", {
      careerId,
      careerTitle,
      skillGapAnalysis,
      question,
      limit
    });
    return unwrap(res);
  },

  // Project Guidance
  async recommendProjects({
    question,
    careerTitle = null,
    preferredTechnologies = [],
    limit = 5
  }) {
    const res = await api.post("/ai/project-guidance/recommend", {
      question,
      careerTitle,
      preferredTechnologies,
      limit
    });
    return unwrap(res);
  },

  async generateProjectImplementationGuidance({ projectData, question = null, limit = 5 }) {
    const res = await api.post("/ai/project-guidance/implement", {
      projectData,
      question,
      limit
    });
    return unwrap(res);
  },

  async suggestProjectImprovements({ projectData, question = null, limit = 5 }) {
    const res = await api.post("/ai/project-guidance/improve", {
      projectData,
      question,
      limit
    });
    return unwrap(res);
  },

  // GitHub Analysis
  async analyzeGitHub({ username = null, githubData = null, question, limit = 5 }) {
    const res = await api.post("/ai/github-analysis/analyze", {
      username,
      githubData,
      question,
      limit
    });
    return unwrap(res);
  },

  async getGitHubImprovementPlan({
    username = null,
    githubData = null,
    question,
    limit = 5
  }) {
    const res = await api.post("/ai/github-analysis/improvement-plan", {
      username,
      githubData,
      question,
      limit
    });
    return unwrap(res);
  },

  async evaluateGitHubCareerAlignment({
    username = null,
    githubData = null,
    careerTitle,
    question = null,
    limit = 5
  }) {
    const res = await api.post("/ai/github-analysis/career-alignment", {
      username,
      githubData,
      careerTitle,
      question,
      limit
    });
    return unwrap(res);
  }
};

import api, { unwrap } from "./api";

export const authService = {
  async register(payload) {
    const res = await api.post("/auth/register", payload);
    return unwrap(res);
  },

  async login(payload) {
    const res = await api.post("/auth/login", payload);
    return unwrap(res);
  },

  async getCurrentUser() {
    const res = await api.get("/auth/me");
    return unwrap(res);
  },

  async logout() {
    const res = await api.post("/auth/logout");
    return res.data;
  }
};

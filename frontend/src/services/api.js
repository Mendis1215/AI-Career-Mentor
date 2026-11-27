import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "/api";

const TOKEN_KEY = "acm_auth_token";
const USER_KEY = "acm_auth_user";

export const getStoredToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

export const setStoredAuth = (token, user, remember = true) => {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem(TOKEN_KEY);
  other.removeItem(USER_KEY);
  if (token) {
    target.setItem(TOKEN_KEY, token);
  }
  if (user) {
    target.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const getStoredUser = () => {
  const raw =
    localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;

    if (status === 401) {
      const requestUrl = error.config?.url || "";
      const isAuthEndpoint =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/register");
      if (!isAuthEndpoint) {
        clearStoredAuth();
        window.dispatchEvent(new CustomEvent("acm:unauthorized"));
      }
    }

    const normalized = new Error(
      payload?.message ||
        error.message ||
        "An unexpected error occurred. Please try again."
    );
    normalized.status = status || 0;
    normalized.errors = payload?.errors || null;
    normalized.isNotFound = status === 404;
    normalized.originalError = error;

    return Promise.reject(normalized);
  }
);

export const unwrap = (response) => response?.data?.data ?? response?.data;

export default api;

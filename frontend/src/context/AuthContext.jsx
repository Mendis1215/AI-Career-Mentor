import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const syncUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await authService.getCurrentUser();
      const loadedUser = data?.user || data;
      setUser(loadedUser);
      setToken(activeToken);
      const remember = Boolean(localStorage.getItem("acm_auth_token"));
      setStoredAuth(activeToken, loadedUser, remember);
      return loadedUser;
    } catch {
      clearStoredAuth();
      setUser(null);
      setToken(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncUser();
  }, [syncUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener("acm:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("acm:unauthorized", handleUnauthorized);
  }, []);

  const login = async ({ email, password, remember = true }) => {
    const data = await authService.login({ email, password });
    const nextToken = data?.token;
    const nextUser = data?.user;
    if (!nextToken || !nextUser) {
      throw new Error("Invalid authentication response from server.");
    }
    setStoredAuth(nextToken, nextUser, remember);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  };

  const register = async ({ firstName, lastName, email, password, confirmPassword }) => {
    const data = await authService.register({
      firstName,
      lastName,
      email,
      password,
      confirmPassword
    });
    return data?.user || data;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Stateless JWT logout; always clear client session
    } finally {
      clearStoredAuth();
      setToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === "admin",
    isStudent: user?.role === "student",
    login,
    register,
    logout,
    refreshUser: syncUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider");
  return ctx;
}

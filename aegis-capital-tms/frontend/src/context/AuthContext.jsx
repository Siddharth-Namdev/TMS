import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";

const TOKEN_KEY = "aegis_tms_token";
const USER_KEY = "aegis_tms_user";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem(USER_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  const applySession = useCallback((authPayload) => {
    localStorage.setItem(TOKEN_KEY, authPayload.token);
    localStorage.setItem(USER_KEY, JSON.stringify(authPayload.user));
    setToken(authPayload.token);
    setUser(authPayload.user);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const response = await apiRequest("/users/me", { token });
        if (active) {
          setUser(response.data);
          localStorage.setItem(USER_KEY, JSON.stringify(response.data));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [clearSession, token]);

  const login = useCallback(
    async (credentials) => {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: credentials
      });
      applySession(response.data);
      return response.data;
    },
    [applySession]
  );

  const signup = useCallback(
    async (payload) => {
      const response = await apiRequest("/auth/signup", {
        method: "POST",
        body: payload
      });
      applySession(response.data);
      return response.data;
    },
    [applySession]
  );

  const updateProfile = useCallback(
    async (payload) => {
      const response = await apiRequest("/users/profile", {
        method: "PUT",
        token,
        body: payload
      });
      localStorage.setItem(USER_KEY, JSON.stringify(response.data));
      setUser(response.data);
      return response.data;
    },
    [token]
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await apiRequest("/auth/logout", { method: "POST", token });
      }
    } finally {
      clearSession();
    }
  }, [clearSession, token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      login,
      signup,
      updateProfile,
      logout
    }),
    [loading, login, logout, signup, token, updateProfile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

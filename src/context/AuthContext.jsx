import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./auth-context";
import api from "../services/api";
import { normalizeUser } from "../utils/roles";

function readStoredUser() {
  try {
    return normalizeUser(JSON.parse(localStorage.getItem("user") || "null"));
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(readStoredUser);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const login = useCallback((authToken, authenticatedUser) => {
    const normalizedUser = normalizeUser(authenticatedUser);
    localStorage.setItem("token", authToken);
    localStorage.setItem("user", JSON.stringify(normalizedUser));
    setToken(authToken);
    setUser(normalizedUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    const normalizedUser = normalizeUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(normalizedUser));
    setUser(normalizedUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return null;

    try {
      const response = await api.get("/auth/me");
      const authenticatedUser = normalizeUser(response.data.user);
      updateUser(authenticatedUser);
      return authenticatedUser;
    } catch {
      return null;
    }
  }, [token, updateUser]);

  useEffect(() => {
    let active = true;

    const refreshCurrentUser = async () => {
      if (!token) {
        if (active) setIsAuthReady(true);
        return;
      }

      await refreshUser();
      if (active) setIsAuthReady(true);
    };

    refreshCurrentUser();
    return () => {
      active = false;
    };
  }, [refreshUser, token]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthReady,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      updateUser,
      refreshUser,
    }),
    [token, user, isAuthReady, login, logout, updateUser, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

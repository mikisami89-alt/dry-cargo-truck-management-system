import { useCallback, useEffect, useMemo, useState } from "react";

import * as authService from "@/services/auth.service";
import { clearAllSubscriptions } from "@/services/rfidEventManager";
import { disconnectSocket } from "@/services/socket";
import { hydrateAuthSession, hasPersistedSession } from "@/services/authSession";
import { authDebug } from "@/utils/authDebug";
import {
  clearAuthStorage,
  getStoredToken,
  getStoredUser,
  setStoredRefreshToken,
  setStoredToken,
  setStoredUser,
} from "@/utils/storage";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [authReady, setAuthReady] = useState(() => !hasPersistedSession());

  // ── Session hydration on mount ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!hasPersistedSession()) {
        authDebug("init:no persisted session");
        if (!cancelled) setAuthReady(true);
        return;
      }

      authDebug("init:restore session");
      const result = await hydrateAuthSession();
      if (cancelled) return;

      if (result.cleared || !result.token) {
        setUser(null);
        setToken(null);
        authDebug("init:session cleared");
      } else {
        setUser(result.user);
        setToken(result.token);
        if (result.user) setStoredUser(result.user);
        authDebug("init:session restored", {
          role: result.user?.role,
          authenticated: Boolean(result.token && result.user),
        });
      }

      setAuthReady(true);
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Cross-tab / token-refresh event listeners ───────────────────────────
  useEffect(() => {
    function onSessionUpdated() {
      const nextToken = getStoredToken();
      const nextUser = getStoredUser();
      authDebug("event:session-updated", {
        hasToken: Boolean(nextToken),
        role: nextUser?.role,
      });
      setToken(nextToken);
      if (nextUser) setUser(nextUser);
    }

    function onLogoutEvent() {
      authDebug("event:logout");
      setToken(null);
      setUser(null);
    }

    window.addEventListener("auth:session-updated", onSessionUpdated);
    window.addEventListener("auth:logout", onLogoutEvent);
    return () => {
      window.removeEventListener("auth:session-updated", onSessionUpdated);
      window.removeEventListener("auth:logout", onLogoutEvent);
    };
  }, []);

  // ── Auth actions ────────────────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    authDebug("login:request");
    const data = await authService.login(credentials);
    if (!data?.token || !data?.user) {
      throw new Error("Invalid login response");
    }

    setToken(data.token);
    setUser(data.user);
    setStoredToken(data.token);
    if (data.refreshToken) {
      setStoredRefreshToken(data.refreshToken);
    }
    setStoredUser(data.user);
    setAuthReady(true);
    authDebug("login:ok", { role: data.user.role, redirectTo: data.redirectTo });
    // Return full response so callers can use redirectTo from backend
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    return authService.register(payload);
  }, []);

  const logout = useCallback(() => {
    authDebug("logout");
    clearAllSubscriptions();
    disconnectSocket();
    setToken(null);
    setUser(null);
    clearAuthStorage();
    setAuthReady(true);
    window.dispatchEvent(new Event("auth:logout"));
  }, []);

  const role = user?.role ?? null;

  const loginWithGoogle = useCallback(async (googleToken) => {
    authDebug("googleLogin:request");
    const data = await authService.googleLogin(googleToken);
    if (!data?.token || !data?.user) {
      throw new Error("Invalid google login response");
    }

    setToken(data.token);
    setUser(data.user);
    setStoredToken(data.token);
    if (data.refreshToken) {
      setStoredRefreshToken(data.refreshToken);
    }
    setStoredUser(data.user);
    setAuthReady(true);
    authDebug("googleLogin:ok", { role: data.user.role, redirectTo: data.redirectTo });
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      isAuthenticated: Boolean(token && user),
      authReady,
      login,
      loginWithGoogle,
      register,
      logout,
    }),
    [user, token, role, authReady, login, loginWithGoogle, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

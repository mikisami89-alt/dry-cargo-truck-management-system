import * as authService from "@/services/auth.service";
import { refreshAccessTokenOnce } from "@/services/tokenRefresh";
import { authDebug } from "@/utils/authDebug";
import { isAuthErrorStatus } from "@/utils/authErrors";
import {
  clearAuthStorage,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
  setStoredUser,
} from "@/utils/storage";

export function hasPersistedSession() {
  return Boolean(getStoredToken() || getStoredRefreshToken());
}

/** Best-effort JWT payload decode for offline session fallback (not verified). */
function decodeJwtPayload(token) {
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function userFromTokenFallback(token, cachedUser) {
  if (cachedUser) return cachedUser;
  const payload = decodeJwtPayload(token);
  if (!payload?.id || !payload?.role) return null;
  return {
    id: payload.id,
    role: payload.role,
    name: payload.name || "User",
    email: payload.email || "",
  };
}

/**
 * Restores session on app boot: refresh if needed, validate via GET /api/auth/me,
 * keep cached session on transient failures, clear only on definitive auth errors.
 */
export async function hydrateAuthSession() {
  const cachedUser = getStoredUser();
  let token = getStoredToken();
  const hasRefresh = Boolean(getStoredRefreshToken());

  authDebug("hydrate:start", {
    hasToken: Boolean(token),
    hasRefresh,
    cachedRole: cachedUser?.role ?? null,
  });

  if (!token && hasRefresh) {
    authDebug("hydrate:refresh (missing access token)");
    const refreshed = await refreshAccessTokenOnce();
    token = getStoredToken();
    if (!refreshed || !token) {
      authDebug("hydrate:refresh failed");
      clearAuthStorage();
      return { user: null, token: null, cleared: true };
    }
    authDebug("hydrate:refresh ok");
  }

  if (!token) {
    authDebug("hydrate:no-session");
    return { user: null, token: null, cleared: false };
  }

  try {
    authDebug("hydrate:validate /api/auth/me");
    const data = await authService.getMe();
    if (data?.user) {
      setStoredUser(data.user);
      authDebug("hydrate:me ok", { role: data.user.role });
      return { user: data.user, token: getStoredToken(), cleared: false };
    }

    const fallback = userFromTokenFallback(token, cachedUser);
    if (fallback) {
      authDebug("hydrate:me empty user, using cache");
      return { user: fallback, token, cleared: false };
    }

    authDebug("hydrate:invalid me response");
    clearAuthStorage();
    return { user: null, token: null, cleared: true };
  } catch (err) {
    const status = err?.status;
    authDebug("hydrate:me error", { status, message: err?.message });

    if (isAuthErrorStatus(status)) {
      clearAuthStorage();
      return { user: null, token: null, cleared: true };
    }

    const fallback = userFromTokenFallback(token, cachedUser);
    if (fallback) {
      authDebug("hydrate:transient error, keeping cached session");
      return { user: fallback, token, cleared: false };
    }

    clearAuthStorage();
    return { user: null, token: null, cleared: true };
  }
}

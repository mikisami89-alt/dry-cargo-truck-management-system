import {
  clearAuthStorage,
  getStoredRefreshToken,
  setStoredRefreshToken,
  setStoredToken,
} from "@/utils/storage";
import { authDebug } from "@/utils/authDebug";
import { isAuthErrorStatus } from "@/utils/authErrors";

const getBaseUrl = () => {
  const env = import.meta.env.VITE_API_URL;
  if (env) return env.replace(/\/$/, "");
  return "";
};

let refreshInFlight = null;

async function postRefresh() {
  const rt = getStoredRefreshToken();
  if (!rt) {
    authDebug("refresh:skip (no refresh token)");
    return false;
  }

  const url = `${getBaseUrl()}/api/auth/refresh`;
  authDebug("refresh:request");

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: rt }),
    });
  } catch (err) {
    authDebug("refresh:network-error", err?.message);
    return false;
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }

  if (!res.ok || !data?.token) {
    authDebug("refresh:failed", { status: res.status });
    if (isAuthErrorStatus(res.status)) {
      clearAuthStorage();
      window.dispatchEvent(new Event("auth:logout"));
    }
    return false;
  }

  setStoredToken(data.token);
  if (data.refreshToken) {
    setStoredRefreshToken(data.refreshToken);
  }
  authDebug("refresh:ok");
  window.dispatchEvent(new Event("auth:session-updated"));
  return true;
}

/** Single-flight refresh used by API calls and boot hydration. */
export function refreshAccessTokenOnce() {
  if (!refreshInFlight) {
    refreshInFlight = postRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

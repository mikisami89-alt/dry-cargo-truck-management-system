import { getStoredRefreshToken, getStoredToken } from "@/utils/storage";
import { authDebug } from "@/utils/authDebug";
import { refreshAccessTokenOnce } from "@/services/tokenRefresh";

/**
 * In dev, Vite proxy forwards `/api` to the backend (see vite.config.js).
 * Override with `VITE_API_URL` for production builds if the API is on another origin.
 */
const getBaseUrl = () => {
  const env =
    import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (env) return String(env).replace(/\/$/, "");
  return "";
};

export { refreshAccessTokenOnce };

/**
 * @param {string} path - e.g. `/api/auth/login`
 * @param {RequestInit & { json?: unknown; skipAuthRefresh?: boolean }} options
 */
export async function apiRequest(path, options = {}) {
  const { json, headers: initHeaders, skipAuthRefresh = false, ...rest } =
    options;
  return execRequest(
    path,
    { json, headers: initHeaders, skipAuthRefresh, ...rest },
    false,
  );
}

async function execRequest(path, options, isRetry) {
  const { json, headers: initHeaders, skipAuthRefresh, ...rest } = options;
  const headers = new Headers(initHeaders);

  const token = getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const url = `${getBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  let res;
  try {
    res = await fetch(url, {
      ...rest,
      headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch (err) {
    const networkErr = new Error(err?.message || "Network request failed");
    networkErr.status = 0;
    throw networkErr;
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json().catch(() => ({}))
    : await res.text();

  if (res.status === 401 && !skipAuthRefresh && !isRetry) {
    const isAuthBypass =
      path.includes("/api/auth/login") ||
      path.includes("/api/auth/register") ||
      path.includes("/api/auth/refresh");
    if (!isAuthBypass && getStoredRefreshToken()) {
      authDebug("api:401 → refresh", path);
      const refreshed = await refreshAccessTokenOnce();
      if (refreshed) {
        return execRequest(path, options, true);
      }
    }
  }

  if (!res.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? data.message
        : typeof data === "string"
          ? data
          : res.statusText;
    const err = new Error(message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

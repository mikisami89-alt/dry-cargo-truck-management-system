import { authDebug } from "@/utils/authDebug";

const TOKEN_KEY = "drycargo_token";
const REFRESH_TOKEN_KEY = "drycargo_refresh_token";
const USER_KEY = "drycargo_user";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    authDebug("storage:token saved");
  } else {
    localStorage.removeItem(TOKEN_KEY);
    authDebug("storage:token cleared");
  }
}

export function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setStoredRefreshToken(refreshToken) {
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    authDebug("storage:refresh-token saved");
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    authDebug("storage:refresh-token cleared");
  }
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    authDebug("storage:user saved", { role: user.role });
  } else {
    localStorage.removeItem(USER_KEY);
    authDebug("storage:user cleared");
  }
}

export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  authDebug("storage:all auth cleared");
}

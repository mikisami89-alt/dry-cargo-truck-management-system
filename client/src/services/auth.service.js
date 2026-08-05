import { apiRequest } from "./api";

export async function login({ email, password }) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    json: { email, password },
    skipAuthRefresh: true,
  });
}

export async function register({ name, email, password }) {
  // role is intentionally omitted — backend always assigns "customer" for self-registration
  return apiRequest("/api/auth/register", {
    method: "POST",
    json: { name, email, password },
    skipAuthRefresh: true,
  });
}

/** Validates access token and returns current user (session restore). */
export async function getMe() {
  return apiRequest("/api/auth/me", { method: "GET" });
}

export async function googleLogin(token) {
  return apiRequest("/api/auth/google", {
    method: "POST",
    json: { token },
    skipAuthRefresh: true,
  });
}

import { apiRequest } from "./api";

/** Public fleet preview for marketing homepage (no auth required). */
export async function getFeaturedFleet(limit = 8) {
  try {
    const response = await apiRequest("/api/trucks/available", {
      skipAuthRefresh: true,
    });
    const list = Array.isArray(response?.data) ? response.data : [];
    return list.slice(0, limit);
  } catch {
    return [];
  }
}

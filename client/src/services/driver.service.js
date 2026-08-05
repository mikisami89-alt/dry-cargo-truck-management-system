import { apiRequest } from "./api";

export async function getDriverBookings() {
  const response = await apiRequest("/api/driver/bookings");
  return response?.data || { driver: { averageRating: 0, ratingsCount: 0 }, bookings: [] };
}

export async function getDriverReviews() {
  const response = await apiRequest("/api/driver/reviews");
  return response?.data?.reviews || [];
}

export async function confirmLoading(bookingId) {
  return apiRequest(`/api/driver/${bookingId}/loading`, { method: "PUT" });
}

export async function confirmUnloading(bookingId) {
  return apiRequest(`/api/driver/${bookingId}/unloading`, { method: "PUT" });
}

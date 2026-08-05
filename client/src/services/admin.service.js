import { apiRequest } from "./api";

export async function getDashboardStats() {
  const response = await apiRequest("/api/admin/dashboard");
  return response?.data || {};
}

export async function getRecentBookings() {
  const response = await apiRequest("/api/admin/recent-bookings");
  return Array.isArray(response?.data) ? response.data : [];
}

export async function createEmployee(payload) {
  return apiRequest("/api/admin/create-employee", {
    method: "POST",
    json: payload,
  });
}

export async function createDriver(payload) {
  return apiRequest("/api/admin/create-driver", {
    method: "POST",
    json: payload,
  });
}

export async function getAllUsers() {
  const response = await apiRequest("/api/admin/users");
  return Array.isArray(response?.data) ? response.data : [];
}

export async function assignDriverToTruck({ truckId, driverId }) {
  return apiRequest(`/api/admin/trucks/${truckId}/assign-driver`, {
    method: "PUT",
    json: { driverId },
  });
}

export async function deleteUser(userId) {
  return apiRequest(`/api/admin/users/${userId}`, {
    method: "DELETE",
  });
}

export async function deleteTruck(truckId) {
  return apiRequest(`/api/admin/trucks/${truckId}`, {
    method: "DELETE",
  });
}


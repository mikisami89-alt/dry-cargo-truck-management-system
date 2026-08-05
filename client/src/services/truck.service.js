import { apiRequest } from "./api";

export async function getAvailableTrucks() {
  const response = await apiRequest("/api/trucks/available");
  return Array.isArray(response?.data) ? response.data : [];
}

export async function getAllTrucks() {
  const response = await apiRequest("/api/trucks");
  return Array.isArray(response?.data) ? response.data : [];
}

export async function createTruck(payload) {
  return apiRequest("/api/trucks", {
    method: "POST",
    json: payload,
  });
}

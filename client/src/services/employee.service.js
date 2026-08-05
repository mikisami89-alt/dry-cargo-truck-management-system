import { apiRequest } from "./api";

export async function getEmployeeReviews() {
    const response = await apiRequest("/api/employee/reviews");
    // Backend returns { success: true, data: { reviews: [], analytics: {} } }
    if (response?.success && response?.data) {
        return response.data;
    }
    return { reviews: [], analytics: {} };
}

export async function getEmployeeStats() {
    const response = await apiRequest("/api/employee/stats");
    if (response?.success && response?.data) {
        return response.data;
    }
    return {};
}

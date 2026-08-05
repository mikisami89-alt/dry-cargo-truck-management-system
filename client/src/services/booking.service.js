import { apiRequest } from "./api";

export async function createBooking({
  truckId,
  cargoDetails,
  pickupLocation,
  destination,
  reservationDateTime,
}) {
  return apiRequest("/api/bookings", {
    method: "POST",
    json: {
      truck: truckId,
      cargoDetails,
      pickupLocation,
      destination,
      ...(reservationDateTime ? { reservationDateTime } : {}),
    },
  });
}

export async function getAllBookings() {
  const response = await apiRequest("/api/bookings", {
    method: "GET",
  });
  return Array.isArray(response?.data) ? response.data : [];
}

export async function getMyBookings() {
  const response = await apiRequest("/api/bookings/my", {
    method: "GET",
  });
  return Array.isArray(response?.data) ? response.data : [];
}

export async function rateDriverForBooking({ bookingId, rating, review }) {
  return apiRequest(`/api/ratings/${bookingId}`, {
    method: "POST",
    json: {
      rating,
      review,
    },
  });
}

export async function acceptBooking(bookingId) {
  return apiRequest(`/api/bookings/${bookingId}/accept`, {
    method: "PUT",
  });
}

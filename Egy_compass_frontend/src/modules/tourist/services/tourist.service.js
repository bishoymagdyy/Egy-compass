import { api } from "@/src/lib/axios";

/**
 * Get current tourist profile
 * GET /api/v1/tourists/profile
 */
export const getTouristProfile = async () => {
  const { data } = await api.get("/tourists/profile");
  return data.data; // Assumes ApiResponse returns data in data.data
};

/**
 * Update travel preferences
 * PUT /api/v1/tourists/preferences
 */
export const updateTravelPreferences = async (travelPreferences) => {
  const { data } = await api.put("/tourists/preferences", { travelPreferences });
  return data.data;
};

/**
 * Get current tourist's bookings
 * GET /api/v1/tourists/bookings
 */
export const getMyBookings = async (options = {}) => {
  const { data } = await api.get("/tourists/bookings", { params: options });
  return data.data;
};

/**
 * Get current tourist's created itineraries
 * GET /api/v1/tourists/itineraries
 */
export const getMyItineraries = async (options = {}) => {
  const { data } = await api.get("/tourists/itineraries", { params: options });
  return data.data;
};

/**
 * Get booking details by ID
 * GET /api/v1/bookings/:id
 */
export const getBookingDetails = async (id) => {
  const { data } = await api.get(`/bookings/${id}`);
  return data.data.booking;
};

/**
 * Cancel a booking
 * PATCH /api/v1/bookings/:id/cancel
 */
export const cancelBooking = async ({ id, reason }) => {
  const { data } = await api.patch(`/bookings/${id}/cancel`, { reason });
  return data.data.booking;
};

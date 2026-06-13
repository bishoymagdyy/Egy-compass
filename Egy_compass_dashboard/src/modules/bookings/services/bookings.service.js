import { api } from "@/src/lib/axios";

/**
 * Bookings Service
 * Handles all API interactions for the Booking Management module.
 */
export const bookingsService = {
  /**
   * List all bookings (Admin/Guide) or my bookings (Tourist)
   * Returns { results: [], pagination: {} }
   */
  async getBookings(params = {}) {
    const response = await api.get('/bookings', { params });
    return response.data.data;
  },

  /**
   * Get single booking details by ID
   */
  async getBookingById(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data.data.booking;
  },

  /**
   * Update booking status
   * Valid statuses: 'Pending', 'Confirmed', 'Completed', 'Cancelled'
   */
  async updateStatus(id, status, cancelReason = null) {
    const payload = { status };
    if (cancelReason) payload.cancelReason = cancelReason;
    
    const response = await api.patch(`/bookings/${id}/status`, payload);
    return response.data.data.booking;
  },

  /**
   * Assign a guide to a booking (Admin only)
   */
  async assignGuide(id, guideId) {
    const response = await api.patch(`/bookings/${id}/assign-guide`, { guideId });
    return response.data.data.booking;
  },

  /**
   * Cancel a booking
   */
  async cancelBooking(id, cancelReason) {
    const response = await api.patch(`/bookings/${id}/cancel`, { cancelReason });
    return response.data.data.booking;
  },

  /**
   * Create a manual booking (Admin only)
   */
  async createManualBooking(data) {
    const response = await api.post('/bookings', data);
    return response.data.data.booking;
  }
};

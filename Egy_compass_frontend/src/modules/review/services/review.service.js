import { api } from "@/src/lib/axios";

export const reviewService = {
  /**
   * Create a new review.
   * Backend requires: { targetId, targetType: 'Landmark' | 'Guide', ratingScore, comment }
   * Enforces that the user has a completed booking.
   */
  create: async (data) => {
    const response = await api.post('/reviews', data);
    return response.data.data;
  },

  /**
   * Delete a review. Only the owner or Admin can delete.
   */
  deleteById: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },

  /**
   * Flag a review for moderation. Requires a reason.
   */
  flag: async (reviewId, reason) => {
    const response = await api.patch(`/reviews/${reviewId}/flag`, { reason });
    return response.data;
  }
};

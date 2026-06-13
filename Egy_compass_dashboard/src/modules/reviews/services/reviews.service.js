import { api } from "@/src/lib/axios";


/**
 * Reviews Service
 * Handles API interactions for reviews.
 */
const reviewsService = {
  /**
   * Fetch approved reviews for a specific target (Guide or Landmark)
   */
  getTargetReviews: async (targetId, params = {}) => {
    const response = await api.get(`/reviews/target/${targetId}`, { params });
    return response.data.data;
  },

  /**
   * Admin: Fetch all reviews with advanced filters
   */
  getAdminReviews: async (params = {}) => {
    const response = await api.get('/reviews', { params });
    return response.data.data;
  },

  /**
   * Admin: Approve a flagged review or clear a flag
   */
  approveReview: async (reviewId) => {
    const response = await api.patch(`/reviews/${reviewId}/approve`);
    return response.data.data;
  },

  /**
   * Delete a review (Admin)
   */
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data.data;
  },

  /**
   * Flag a review for moderation (Public/Guide)
   */
  flagReview: async (reviewId, reason) => {
    const response = await api.patch(`/reviews/${reviewId}/flag`, { reason });
    return response.data.data;
  }
};

export default reviewsService;

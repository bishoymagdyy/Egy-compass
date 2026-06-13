import { api } from "@/src/lib/axios";

/**
 * Landmarks Service
 * Handles all API interactions for the Landmark Management module.
 */
export const landmarksService = {
  /**
   * List landmarks with pagination and filters
   * Returns { results: [], pagination: {} }
   */
  async getLandmarks(params = {}) {
    const response = await api.get('/landmarks', { params });
    return response.data.data;
  },

  /**
   * Get single landmark details by ID
   * Returns the landmark object
   */
  async getLandmarkById(id) {
    const response = await api.get(`/landmarks/${id}`);
    return response.data.data.landmark;
  },

  /**
   * Create a new landmark
   * Returns the created landmark object
   */
  async createLandmark(payload) {
    const response = await api.post('/landmarks', payload);
    return response.data.data.landmark;
  },

  /**
   * Update existing landmark
   * Returns the updated landmark object
   */
  async updateLandmark(id, payload) {
    const response = await api.put(`/landmarks/${id}`, payload);
    return response.data.data.landmark;
  },

  /**
   * Toggle landmark active status
   * Returns the updated landmark object
   */
  async toggleActive(id) {
    const response = await api.patch(`/landmarks/${id}/toggle-active`);
    return response.data.data.landmark;
  },

  /**
   * Archive landmark (soft-delete)
   */
  async deleteLandmark(id) {
    const response = await api.delete(`/landmarks/${id}`);
    return response.data;
  },

  /**
   * Restore deactivated landmark
   */
  async restoreLandmark(id) {
    const response = await api.patch(`/landmarks/${id}/restore`);
    return response.data.data.landmark;
  },

  /**
   * Get nearby landmarks for a location
   */
  async getNearby(params = {}) {
    const response = await api.get('/landmarks/nearby', { params });
    return response.data.data.landmarks;
  },

  /**
   * Get availability calendar
   */
  async getAvailability(id, from, to) {
    const response = await api.get(`/landmarks/${id}/availability`, { 
      params: { from, to } 
    });
    return response.data.data;
  },

  /**
   * Get authorized guides for a landmark
   */
  async getGuides(id, params = {}) {
    const response = await api.get(`/landmarks/${id}/guides`, { params });
    return response.data.data;
  },

  /**
   * Get AI-modeled similar landmarks
   */
  async getSimilar(id, limit = 3) {
    const response = await api.get(`/landmarks/${id}/similar`, { 
      params: { limit } 
    });
    return response.data.data.similarities;
  },

  /**
   * List assignable approved guides (public list endpoint)
   */
  async getAssignableGuides(params = { page: 1, limit: 50 }) {
    const response = await api.get('/guides', { params });
    return response.data.data;
  },

  /**
   * Assign this landmark to a guide profile (admin)
   */
  async assignLandmarkToGuide(profileId, landmarkId) {
    const response = await api.patch(`/admin/guides/${profileId}/landmarks`, {
      landmarkIds: [landmarkId],
    });
    return response.data.data;
  },

  /**
   * Remove this landmark from a guide profile (admin)
   */
  async removeLandmarkFromGuide(profileId, landmarkId) {
    const response = await api.delete(`/admin/guides/${profileId}/landmarks`, {
      data: {
        landmarkIds: [landmarkId],
      },
    });
    return response.data.data;
  }
};

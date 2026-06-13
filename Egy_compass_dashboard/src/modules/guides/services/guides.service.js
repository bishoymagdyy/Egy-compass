import { api } from "@/src/lib/axios";

/**
 * Guides Service
 * Handles all API interactions for Guide Management (Admin portal)
 */
export const guidesService = {
  /**
   * Get all pending guide applications with pagination
   */
  async getPendingGuides(params = {}) {
    const response = await api.get('/admin/guides/pending', { params });
    return response.data.data;
  },

  /**
   * Get all approved guides (Public list)
   */
  async getApprovedGuides(params = {}) {
    const response = await api.get('/guides', { params });
    return response.data.data;
  },

  /**
   * Get single guide profile details
   */
  async getGuideById(profileId) {
    const response = await api.get(`/admin/guides/${profileId}`);
    return response.data.data.profile;
  },

  /**
   * Update guide status to Approved
   */
  async approveGuide(profileId) {
    const response = await api.patch(`/admin/guides/${profileId}/approve`);
    return response.data.data;
  },

  /**
   * Update guide status to Rejected
   */
  async rejectGuide(profileId, reason) {
    const response = await api.patch(`/admin/guides/${profileId}/reject`, { reason });
    return response.data.data;
  },

  /**
   * Assign landmarks to a guide
   */
  async assignLandmarks(profileId, { landmarkIds, assignAll }) {
    const payload = {};
    if (assignAll) payload.assignAll = true;
    else payload.landmarkIds = landmarkIds;
    
    // We are using PATCH for assignment according to API routes
    const response = await api.patch(`/admin/guides/${profileId}/landmarks`, payload);
    return response.data.data;
  },

  /**
   * Remove landmarks from a guide
   */
  async removeLandmarks(profileId, { landmarkIds, removeAll }) {
    const payload = {};
    if (removeAll) payload.removeAll = true;
    else payload.landmarkIds = landmarkIds;
    
    // Use DELETE with body for removing
    const response = await api.delete(`/admin/guides/${profileId}/landmarks`, { data: payload });
    return response.data.data;
  },

  /**
   * Get booking history (expeditions) for a guide
   */
  async getGuideBookings(profileId, params = {}) {
    // We use the central bookings endpoint with a guideId filter
    const response = await api.get('/bookings', { 
      params: { ...params, guideId: profileId } 
    });
    return response.data.data;
  },

  /**
   * Get My Profile (Guide Role)
   */
  async getMe() {
    const response = await api.get('/guides/me');
    return response.data.data.profile;
  },

  /**
   * Update My Schedule (Guide Role)
   */
  async updateSchedule(payload) {
    const response = await api.patch('/guides/me/schedule', payload);
    return response.data.data.profile;
  },

  /**
   * Update My Profile (Guide Role)
   */
  async updateMyProfile(payload) {
    const response = await api.patch('/guides/me/profile', payload);
    return response.data.data.profile;
  },

  /**
   * Update Guide Profile (Admin Role)
   */
  async updateAdminGuideProfile(profileId, payload) {
    const response = await api.patch(`/admin/guides/${profileId}/profile`, payload);
    return response.data.data.profile;
  }
};

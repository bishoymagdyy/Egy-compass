import { api } from "@/src/lib/axios";
import { removeEmptyParams } from "@/src/utils/removeEmptyParams";

export const guideService = {
  /**
   * Apply to become a tour guide
   * POST /guides/apply
   */
  apply: async (data) => {
    const response = await api.post("/guides/apply", data);
    return response.data;
  },

  /**
   * Get the current user's guide profile
   * GET /guides/me
   */
  getMyProfile: async () => {
    try {
      const response = await api.get("/guides/me");
      return response.data.data.profile;
    } catch (error) {
      if (error.response?.status === 404) return null;
      throw error;
    }
  },

  /**
   * Browse approved public guides
   * GET /guides?page=&limit=
   */
  listPublicGuides: async (filters = {}) => {
    const cleanFilters = removeEmptyParams({ page: 1, limit: 12, ...filters });
    const params = new URLSearchParams(cleanFilters);
    const response = await api.get(`/guides?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Update guide schedule (work days, shift times, timezone)
   * PATCH /guides/me/schedule
   */
  updateSchedule: async (data) => {
    const response = await api.patch("/guides/me/schedule", data);
    return response.data.data.profile;
  },

  /**
   * Get a single guide by slug from the public API
   */
  getGuideBySlug: async (slug) => {
    const response = await api.get(`/guides/${slug}`);
    return response.data.data.profile;
  },
};

import { api } from "@/src/lib/axios";
import { removeEmptyParams } from "@/src/utils/removeEmptyParams";

export const itineraryService = {
  /**
   * Discover public and featured itineraries.
   * GET /itineraries/discover?page=&limit=&tag=&sort=&order=
   */
  discoverPublic: async (filters = {}) => {
    const cleanFilters = removeEmptyParams({ page: 1, limit: 12, ...filters });
    const params = new URLSearchParams(cleanFilters);
    const response = await api.get(`/itineraries/discover?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get the current user's itineraries (Draft, Confirmed, Completed).
   * GET /itineraries/mine?page=&limit=&status=
   */
  getMyItineraries: async (filters = {}) => {
    const cleanFilters = removeEmptyParams({ page: 1, limit: 6, ...filters });
    const params = new URLSearchParams(cleanFilters);
    const response = await api.get(`/itineraries/mine?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get full details of an itinerary by its ID or Slug.
   * GET /itineraries/:id
   */
  getById: async (idOrSlug) => {
    const response = await api.get(`/itineraries/${idOrSlug}`);
    return response.data.data;
  },

  /**
   * Create a new itinerary draft.
   * POST /itineraries
   */
  create: async (data) => {
    const response = await api.post("/itineraries", data);
    return response.data.data;
  },

  /**
   * Update an existing draft itinerary.
   * PATCH /itineraries/:id
   */
  update: async (id, data) => {
    const response = await api.patch(`/itineraries/${id}`, data);
    return response.data.data;
  },

  /**
   * Delete an itinerary.
   * DELETE /itineraries/:id
   */
  deleteById: async (id) => {
    const response = await api.delete(`/itineraries/${id}`);
    return response.data.data;
  },

  /**
   * Book an entire itinerary package.
   * POST /itineraries/:id/book
   */
  book: async (id, data = {}) => {
    const response = await api.post(`/itineraries/${id}/book`, data);
    return response.data.data;
  },

  /**
   * Cancel an entire itinerary package.
   * POST /itineraries/:id/cancel
   */
  cancel: async (id) => {
    const response = await api.post(`/itineraries/${id}/cancel`);
    return response.data.data;
  },

  /**
   * Toggle the public visibility of an itinerary.
   * PATCH /itineraries/:id/toggle-public
   */
  togglePublic: async (id) => {
    const response = await api.patch(`/itineraries/${id}/toggle-public`);
    return response.data.data;
  },

  /**
   * Clone a public or featured itinerary to the user's drafts.
   * POST /itineraries/:id/clone
   */
  clone: async (id) => {
    const response = await api.post(`/itineraries/${id}/clone`);
    return response.data.data;
  },
};

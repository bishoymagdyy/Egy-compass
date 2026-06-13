import { api } from "@/src/lib/axios";

export const exploreLandmarkService = {
  /**
   * Get paginated landmarks with full filtering support.
   * Backend: GET /landmarks?city=&tag=&search=&sort=&order=&page=&limit=
   */
  getAll: async ({ page = 1, limit = 12, tag, city, sort = "averageRating", order = "desc", search } = {}) => {
    const params = new URLSearchParams({ page, limit, sort, order });
    if (tag) params.set("tag", tag);
    if (city) params.set("city", city);
    if (search) params.set("search", search);
    const response = await api.get(`/landmarks?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get a single landmark by slug or ID.
   * Backend: GET /landmarks/:id (resolveId handles slug → ObjectId)
   */
  getBySlug: async (slug) => {
    const response = await api.get(`/landmarks/${slug}`);
    return response.data.data.landmark;
  },

  /**
   * Get AI-driven similar landmarks.
   * Backend: GET /landmarks/:id/similar?limit=3
   */
  getSimilar: async (id, limit = 3) => {
    const response = await api.get(`/landmarks/${id}/similar?limit=${limit}`);
    return response.data.data.similarities;
  },

  /**
   * Get reviews for a landmark.
   * Backend: GET /reviews/target/:targetId?page=&limit=&sort=
   */
  
  getGuides: async (landmarkId, { page = 1, limit = 6, date } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (date) params.set('date', date);
    const response = await api.get(`/landmarks/${landmarkId}/guides?${params.toString()}`);
    return response.data.data;
  },

  getAvailability: async (landmarkId, from, to) => {
    const response = await api.get(`/landmarks/${landmarkId}/availability?from=${from}&to=${to}`);
    return response.data.data;
  },

  getReviews: async (targetId, { page = 1, limit = 5, sort = "newest" } = {}) => {
    const response = await api.get(`/reviews/target/${targetId}?page=${page}&limit=${limit}&sort=${sort}`);
    return response.data.data;
  },

  /**
   * Get nearby landmarks using browser geolocation.
   * Backend: GET /landmarks/nearby?lat=&lng=&radius=
   */
  getNearby: async (lat, lng, radius = 50) => {
    const response = await api.get(`/landmarks/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
    return response.data.data.landmarks;
  },
};

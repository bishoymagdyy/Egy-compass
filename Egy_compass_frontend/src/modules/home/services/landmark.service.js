import { api } from "@/src/lib/axios";

export const landmarkService = {
  /**
   * Fetches the top-rated landmarks (limit 6)
   */
  getTopDestinations: async () => {
    const response = await api.get(`/landmarks?sort=averageRating&order=desc&limit=6`);
    return response.data.data.results;
  },

  /**
   * Fetches landmarks filtered by an era tag (e.g. 'ancient', 'islamic', 'modern').
   * When tag is 'all', fetches all landmarks without filtering.
   */
  getByTag: async (tag) => {
    if (tag === "all") {
      const response = await api.get(`/landmarks?limit=100`);
      return response.data.data.results;
    }
    const response = await api.get(`/landmarks?tag=${tag}&limit=50`);
    return response.data.data.results;
  },

  /**
   * Fetches full details for a single landmark by its ID.
   */
  getById: async (id) => {
    const response = await api.get(`/landmarks/${id}`);
    return response.data.data.landmark;
  },
};

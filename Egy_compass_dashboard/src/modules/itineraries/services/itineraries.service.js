import { api } from "@/src/lib/axios";

export const itinerariesService = {
  async listAdminItineraries(params = {}) {
    const response = await api.get("/admin/itineraries", { params });
    return response.data.data;
  },

  async getAdminItineraryById(id) {
    const response = await api.get(`/admin/itineraries/${id}`);
    return response.data.data;
  },

  async createFeaturedItinerary(payload) {
    const response = await api.post("/admin/itineraries", payload);
    return response.data.data;
  },

  async updateFeaturedItinerary(id, payload) {
    const response = await api.patch(`/admin/itineraries/${id}`, payload);
    return response.data.data;
  },

  async deleteFeaturedItinerary(id) {
    const response = await api.delete(`/admin/itineraries/${id}`);
    return response.data.data;
  },

  async toggleFeaturedItinerary(id) {
    const response = await api.patch(`/admin/itineraries/${id}/feature`);
    return response.data.data;
  },
};

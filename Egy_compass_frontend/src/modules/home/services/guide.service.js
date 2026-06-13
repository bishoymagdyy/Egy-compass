import { api } from "@/src/lib/axios";

export const guideService = {
  /**
   * Fetches the top-rated, approved, available guides (sorted by rating desc).
   * Backend handles bio localization via x-locale header.
   */
  getTopGuides: async () => {
    const response = await api.get("/guides?limit=6");
    return response.data.data.results;
  },
};

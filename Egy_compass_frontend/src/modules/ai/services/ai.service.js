import { api } from "@/src/lib/axios";

export const aiService = {
  /**
   * Send a chat message to the AI assistant.
   * POST /ai/chat
   * @param {string} message - The user's message
   * @param {Array} history - Previous chat messages [{role, content}]
   * @returns {string} The AI's reply text
   */
  sendMessage: async (message, history = [], activeItineraryId = null) => {
    const response = await api.post("/ai/chat", { message, history, activeItineraryId });
    return response.data.data;
  },
};

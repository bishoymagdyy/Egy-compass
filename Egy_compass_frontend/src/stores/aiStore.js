import { create } from 'zustand';

export const useAiStore = create((set) => ({
  activeItineraryId: null,
  isChatOpen: false,

  setActiveItinerary: (id) => set({ activeItineraryId: id }),
  openChat: () => set({ isChatOpen: true }),
  closeChat: () => set({ isChatOpen: false }),
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
}));

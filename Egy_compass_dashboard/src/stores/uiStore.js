import { create } from 'zustand';

/**
 * Global UI State Store
 * 
 * Manages UI-related states like the mobile navigation drawer.
 */
export const useUIStore = create((set) => ({
  isMobileSidebarOpen: false,
  isDesktopSidebarCollapsed: false,
  
  toggleMobileSidebar: () => set((state) => ({ 
    isMobileSidebarOpen: !state.isMobileSidebarOpen 
  })),

  toggleDesktopSidebarCollapsed: () => set((state) => ({
    isDesktopSidebarCollapsed: !state.isDesktopSidebarCollapsed
  })),
  
  setMobileSidebarOpen: (isOpen) => set({ 
    isMobileSidebarOpen: isOpen 
  }),

  setDesktopSidebarCollapsed: (isCollapsed) => set({
    isDesktopSidebarCollapsed: isCollapsed
  }),
}));

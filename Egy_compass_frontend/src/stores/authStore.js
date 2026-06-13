import { create } from 'zustand';

/**
 * Global Frontend Authentication State
 * 
 * Note: We DO NOT persist this to localStorage for security. 
 * The real source of truth is the httpOnly cookie holding the JWT.
 * 
 * This store only holds the decoded user profile data (name, email, role)
 * to instantly update the UI. It gets populated on app mount by calling /auth/me.
 */
export const useAuthStore = create((set) => ({
  user: null, 
  role: null, // Extracted for easier UI gating: e.g., role === 'Tourist'
  isAuthenticated: false,
  
  // Called after a successful login OR the initial app mount check
  setUser: (userData) => set({ 
    user: userData, 
    role: userData?.role || null,
    isAuthenticated: !!userData
  }),
  
  // Called on explicit logout OR when the Axios interceptor catches a failed refresh
  clearUser: () => set({ 
    user: null, 
    role: null,
    isAuthenticated: false
  }),
}));

import axios from 'axios';
import { useAuthStore } from '@/src/stores/authStore';

// Server-side (SSR/Server Components) needs the full backend URL because there's no
// browser and no proxy — a relative path like '/api/v1' has no hostname to resolve to.
// Client-side uses the relative path so requests go through the Next.js proxy (rewrites),
// making cookies same-origin — fixes Safari/Chrome mobile blocking cross-site cookies.
const isServer = typeof window === 'undefined';
const baseURL = isServer
  ? `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/v1`
  : '/api/v1';

// Create a configured Axios instance
export const api = axios.create({
  baseURL,

  // CRITICAL: This ensures httpOnly cookies (like access_token and refresh_token) 
  // are automatically sent to the backend with every request.
  withCredentials: true,
});

// Helper to extract locale from URL pathname
const getLocaleFromPath = (pathname) => {
  if (typeof window === 'undefined') return null;
  // Match /ar/, /en/, /fr/ at the start of path
  const match = pathname.match(/^\/(ar|en|fr)(?:\/|$)/);
  return match ? match[1] : null;
};

// Request Interceptor: Add x-locale header from URL
api.interceptors.request.use(
  (config) => {
    // Tell the backend this request comes from the user app (tourists and guides)
    config.headers['x-app-type'] = 'user';

    if (typeof window !== 'undefined') {
      const locale = getLocaleFromPath(window.location.pathname);
      if (locale) {
        config.headers['x-locale'] = locale;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for global error handling and Token Refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't intercept token refresh or login endpoints — let them fail naturally
    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/login');

    // SCENARIO 1: We got a 401 Unauthorized (Access token expired)
    // Only attempt refresh for protected data requests, not for auth checks
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      try {
        // Attempt to silently refresh the token via the httpOnly refresh_token cookie
        await api.post('/auth/refresh');

        // If successful, replay the original failed request
        return api(originalRequest);
      } catch (refreshError) {
        // SCENARIO 2: Refresh token is also expired or invalid.
        // Clear the frontend auth state so the UI updates immediately
        useAuthStore.getState().clearUser();

        // Only redirect if on a page that requires auth (not home/explore/public pages)
        if (typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          const isProtectedRoute = currentPath.includes('/dashboard') ||
            currentPath.includes('/profile');
          if (isProtectedRoute && !currentPath.includes('/login')) {
            const locale = getLocaleFromPath(currentPath) || 'en';
            window.location.href = `/${locale}/login?expired=true`;
          }
        }
        return Promise.reject(refreshError);
      }
    }

    // Pass through all other errors (400, 403, 404, 500) to React Query
    return Promise.reject(error);
  }
);

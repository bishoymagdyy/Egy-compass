import axios from 'axios';
import { useAuthStore } from '@/src/stores/authStore';

// Create a configured Axios instance
export const api = axios.create({
  // Fallback to localhost if env var isn't set yet
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  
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
    console.log('[Axios Interceptor] Called. window.location:', typeof window !== 'undefined' ? window.location.pathname : 'undefined');
    // Tell the backend this request comes from the dashboard
    config.headers['x-app-type'] = 'dashboard';
    
    if (typeof window !== 'undefined') {
      const locale = getLocaleFromPath(window.location.pathname);
      console.log('[Axios] getLocaleFromPath result:', locale, 'path:', window.location.pathname);
      if (locale) {
        config.headers['x-locale'] = locale;
        console.log('[Axios] Set x-locale header:', locale);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ──── Refresh Token Mutex ────────────────────────────────────────────────────
// When multiple requests fail with 401 simultaneously, we must NOT fire 
// multiple POST /auth/refresh calls. With token rotation, only the first 
// succeeds — the rest would fail (old refresh token is now invalid), triggering
// clearUser() and kicking the user to login. This mutex queues subsequent 
// 401 requests behind a single in-flight refresh.
let isRefreshing = false;
let refreshQueue = []; // Array of { resolve, reject } for queued requests

const processQueue = (error) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });
  refreshQueue = [];
};

// Response Interceptor for global error handling and Token Refresh
api.interceptors.response.use(
  (response) => {
    // Return standard responses without interference
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't intercept auth-related endpoints — let them fail naturally to React Query.
    // NOTE: /auth/me is intentionally NOT excluded here. It's a protected endpoint
    // and MUST trigger the refresh flow when the access token expires. Excluding it 
    // was the root cause of the sidebar disappearing — the 401 would bypass refresh,
    // propagate as an error, and clearUser() would wipe the role from the store.
    const isAuthEndpoint = 
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/logout') ||
      originalRequest.url?.includes('/auth/login');

    // SCENARIO 1: We got a 401 Unauthorized (Access token expired)
    // Only attempt refresh for protected data requests, not for auth checks
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      // If a refresh is already in-flight, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      isRefreshing = true;
      
      try {
        // Attempt to silently refresh the token via the httpOnly refresh_token cookie
        await api.post('/auth/refresh');
        
        // Refresh succeeded — unblock all queued requests
        processQueue(null);

        // Replay the original failed request
        return api(originalRequest);
      } catch (refreshError) {
        // SCENARIO 2: Refresh token is also expired or invalid. 
        // The user must log in again.
        processQueue(refreshError);
        useAuthStore.getState().clearUser();
        if (typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          // Guard: Do not force-reload if already at the login entry point
          // We check for /login to accommodate localized prefixes like /ar/login
          if (!currentPath.includes('/login')) {
            const locale = getLocaleFromPath(currentPath) || 'en';
            window.location.href = `/${locale}/login?expired=true`;
          }
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Pass through all other errors (400, 403, 404, 500) to be caught by the React Query hooks
    return Promise.reject(error);
  }
);

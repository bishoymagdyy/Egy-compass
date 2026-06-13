"use client";

import { useEffect } from "react";
import { usePathname } from "@/src/i18n/navigation";
import { useMe } from "@/src/modules/auth/hooks/useAuth";
import { useAuthStore } from "@/src/stores/authStore";

/**
 * AuthProvider - The Session Guardian
 * 
 * This provider handles the initial session bootstrapping. It calls the 
 * /auth/me endpoint on mount to retrieve the user's profile from the httpOnly
 * cookie. 
 * 
 * V3: Removed dangerous auto-clearUser on error. The auth store should only
 * be cleared by:
 *  1. Explicit logout (useLogout)
 *  2. The axios interceptor when the refresh token is also expired
 */
export function AuthProvider({ children }) {
  const pathname = usePathname() || "";
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // 1. Identify if we are on an Auth page (Login, Reset, etc.) 
  const isAuthPath = pathname.includes("/login") || 
                     pathname.includes("/register") || 
                     pathname.includes("/forgot-password") || 
                     pathname.includes("/reset-password") ||
                     pathname.includes("/verify-email");

  // 2. Only fetch 'me' if NOT on an auth path
  const { data: user, isError } = useMe({
    enabled: !isAuthPath
  });

  // Populate store when useMe succeeds
  useEffect(() => {
    if (user) {
      setUser(user);
    }
  }, [user, setUser]);

  // Only clear the store if useMe errored AND we thought the user was logged in.
  // This prevents a stale/transient 401 from wiping out a freshly-set login.
  useEffect(() => {
    if (isError && isAuthenticated) {
      clearUser();
    }
  }, [isError, isAuthenticated, clearUser]);

  return <>{children}</>;
}

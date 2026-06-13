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
 * V3 Fix: Prevents sidebar disappearance during token refresh.
 * The old `isError → clearUser()` was too aggressive — a transient 401 during
 * the Axios interceptor's refresh cycle would wipe the Zustand store, causing
 * `role` to become null and the Sidebar to render empty. Now we only clear on
 * definitive failures (non-401 errors, or when the query fully settles as error
 * without data).
 */
export function AuthProvider({ children }) {
  const pathname = usePathname();
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

  // 1. Identify if we are on an Auth page (Login, Reset, etc.) 
  const isAuthPath = pathname.includes("/login") || 
                     pathname.includes("/forgot-password") || 
                     pathname.includes("/reset-password");

  // 2. Only fetch 'me' if NOT on an auth path
  const { data: user, isError, error, isFetching } = useMe({
    enabled: !isAuthPath
  });

  // 3. Sync user data to Zustand when available
  useEffect(() => {
    if (user) {
      setUser(user);
    }
  }, [user, setUser]);

  // 4. Only clear user when auth has DEFINITIVELY failed:
  //    - The query is in error state AND is NOT currently fetching 
  //      (i.e., the Axios interceptor's refresh attempt has already completed/failed)
  //    - AND we don't already have cached user data 
  //      (prevents clearing during background refetch failures)
  useEffect(() => {
    if (isError && !isFetching && !user) {
      clearUser();
    }
  }, [isError, isFetching, user, clearUser]);

  return <>{children}</>;
}


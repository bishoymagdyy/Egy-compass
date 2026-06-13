"use client";

import React, { useEffect } from "react";
import { ThemeProvider, useTheme } from 'next-themes';
import { QueryProvider } from './query-provider';
import { ToastProvider } from './toast-provider';
import { AuthProvider } from './AuthProvider';

/**
 * ThemeSync - The Silent Synchronizer
 * 
 * next-themes' automatic class management (attribute="class") triggers 
 * React 19 script warnings. We manually synchronize the theme here 
 * to keep the console 100% silent while retaining full functionality.
 */
const THEME_COOKIE = "egy-compass-theme";

function ThemeSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
    // Mirror localStorage preference so the server layout can SSR the correct `light`/`dark` on <html> (no blocking script; React 19–safe).
    document.cookie = `${THEME_COOKIE}=${resolvedTheme};path=/;max-age=31536000;SameSite=Lax`;
  }, [resolvedTheme]);

  return null;
}

/**
 * Global App Providers
 * 
 * V5 Optimization: Disabled next-themes automatic script injection to satisfy 
 * React 19. Manual synchronization is handled by <ThemeSync />.
 */
export default function Providers({ children }) {
  // next-themes injects a <script> for pre-hydration theme; React 19 errors on that during
  // client renders. Passing scriptProps only on the client avoids it (see next-themes issues).
  const scriptProps =
    typeof window === "undefined" ? undefined : { type: "application/json" };

  return (
    <ThemeProvider
      scriptProps={scriptProps}
      defaultTheme="dark"
      enableSystem={false}
      storageKey="egy-compass-theme"
    >
      <ThemeSync />
      <QueryProvider>
        <AuthProvider />
        <ToastProvider />
        {children}
      </QueryProvider>
    </ThemeProvider>
  );
}

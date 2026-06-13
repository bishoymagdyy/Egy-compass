"use client";

import React, { useEffect } from "react";
import { ThemeProvider, useTheme } from 'next-themes';
import { QueryProvider } from './query-provider';
import { ToastProvider } from './toast-provider';
import { AuthProvider } from './AuthProvider';
import { IntlProvider } from './intl-provider';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AiChatWidget from '../modules/ai/components/AiChatWidget';
import { usePathname } from 'next/navigation';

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
    document.cookie = `${THEME_COOKIE}=${resolvedTheme};path=/;max-age=31536000;SameSite=Lax`;
  }, [resolvedTheme]);

  return null;
}

/**
 * Global App Providers
 * 
 * Stack: ThemeProvider → ThemeSync → QueryProvider → IntlProvider → AuthProvider + ToastProvider → children
 */
export default function Providers({ children, locale, messages }) {
  const scriptProps =
    typeof window === "undefined" ? undefined : { type: "application/json" };

  const pathname = usePathname() || '';
  const isExcludedRoute = ['/login', '/register', '/forgot', '/reset', '/verify', '/error', '/unauthorized', '/404', '/500'].some(route => pathname.includes(route));

  return (
    <ThemeProvider
      scriptProps={scriptProps}
      defaultTheme="dark"
      enableSystem={false}
      storageKey="egy-compass-theme"
    >
      <ThemeSync />
      <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
        <QueryProvider>
          <IntlProvider locale={locale} messages={messages}>
            <AuthProvider>
              <ToastProvider />
              {children}
              {!isExcludedRoute && <AiChatWidget />}
            </AuthProvider>
          </IntlProvider>
        </QueryProvider>
      </GoogleOAuthProvider>
    </ThemeProvider>
  );
}

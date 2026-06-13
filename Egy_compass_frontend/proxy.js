import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { routing } from './src/i18n/routing';

const { locales, defaultLocale } = routing;

// Initialize the next-intl middleware
const intlMiddleware = createMiddleware(routing);

// /**
//  * Next.js 16 Proxy - "The Tourist Gatekeeper"
//  * 
//  * Rules:
//  * - Logged in  → can go anywhere EXCEPT auth pages (/login, /register, etc.)
//  * - Logged out → can go anywhere EXCEPT protected pages (/dashboard, /explore/*/book)
//  * - Both       → can freely access home (/) and all explore pages
//  */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  // Skip prefetch & prerender — just let intl handle them
  const isPrefetch = request.headers.get('next-router-prefetch') ||
    request.headers.get('purpose') === 'prefetch';
  const isPrerender = request.headers.get('x-nextjs-prerender') ||
    request.headers.get('x-prerender-revalidate');

  // Always run intl middleware for locale handling
  const response = await Promise.resolve(intlMiddleware(request));

  // If intl itself is redirecting (e.g. / → /en), let it through immediately
  if (response.status === 301 || response.status === 302 || response.status === 307 || response.status === 308) {
    return response;
  }

  if (isPrerender || isPrefetch) {
    return response;
  }

  // Strip locale prefix to get the real path for comparison
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  const normalizedPathname = pathnameLocale
    ? pathname.replace(new RegExp(`^/${pathnameLocale}`), '') || '/'
    : pathname;

  const currentLocale = pathnameLocale || defaultLocale;

  // Token check (httpOnly cookies set by the backend)
  const accessToken = request.cookies.get('user_access_token')?.value || request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('user_refresh_token')?.value || request.cookies.get('refresh_token')?.value;
  const isLoggedIn = !!(accessToken || refreshToken);

  // Auth-only pages (logged-in users should not revisit these)
  const isAuthPage = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password']
    .some((p) => normalizedPathname.startsWith(p));

  // Protected pages (require login)
  const isProtectedPage = normalizedPathname.startsWith('/dashboard') ||
    /^\/explore\/.+\/book$/.test(normalizedPathname);

  // Rule 1: Logged-out user trying to access a protected page → send to login
  if (!isLoggedIn && isProtectedPage) {
    return NextResponse.redirect(new URL(`/${currentLocale}/login`, request.url));
  }

  // Rule 2: Logged-in user trying to access an auth page → send to home
  // EXCEPTION: If the axios interceptor explicitly sent them here because tokens
  // are dead (expired=true) or they just logged out (logout=true), we MUST let
  // them reach the login page. Otherwise they get trapped in an infinite redirect
  // loop because the stale httpOnly cookie hasn't been cleared from the browser yet.
  if (isLoggedIn && isAuthPage) {
    const isExpired = request.nextUrl.searchParams.get('expired') === 'true';
    const isLogout = request.nextUrl.searchParams.get('logout') === 'true';

    if (!isExpired && !isLogout) {
      return NextResponse.redirect(new URL(`/${currentLocale}`, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$|.*\\.webp$|favicon.ico).*)',
  ],
};

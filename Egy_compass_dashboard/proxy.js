import createIntlMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { routing } from './src/i18n/routing';

const { locales, defaultLocale } = routing;

/**
 * JWT Payload Extractor (Safe for Edge Runtime)
 */
function getJwtPayload(token) {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch (e) {
    return null;
  }
}

// 1. Initialize next-intl middleware
const intlMiddleware = createIntlMiddleware(routing);

/**
 * Next.js Proxy - "The Internationalized Gatekeeper"
 * 
 * Handles both Locale routing and Role-Based Access Control (RBAC).
 * Optimized for Next.js 16 'unstable_instant' validation.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isPrefetch = request.headers.get('next-router-prefetch') || 
                     request.headers.get('purpose') === 'prefetch';
  
  // Next.js 16 Internal: Detect Prerender/Validation phase
  const isPrerender = request.headers.get('x-nextjs-prerender') || 
                       request.headers.get('x-prerender-revalidate');

  // 1. Run Locale Middleware first (CRITICAL: AWAIT this in Next 16)
  const response = await intlMiddleware(request);

  // 2. Identify locale for path normalization
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  const normalizedPathname = pathnameLocale 
    ? pathname.replace(new RegExp(`^/${pathnameLocale}`), '') || '/'
    : pathname;

  // 3. Security Data
  const accessToken = request.cookies.get('admin_access_token')?.value || request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('admin_refresh_token')?.value || request.cookies.get('refresh_token')?.value;
  const activeToken = accessToken || refreshToken;

  const isAuthPath = normalizedPathname.startsWith('/login') || 
                     normalizedPathname.startsWith('/forgot-password') || 
                     normalizedPathname.startsWith('/reset-password');
  
  const isDashboardPath = normalizedPathname.startsWith('/dashboard') || 
                          normalizedPathname.startsWith('/admin') || 
                          normalizedPathname.startsWith('/guide') ||
                          normalizedPathname === '/';

  const currentLocale = pathnameLocale || defaultLocale;

  // TRACE LOG: Helping us see the locale flow in the terminal
  if (!isPrefetch && !isPrerender) {
    console.log(`[PROXY] Path: ${pathname} | Locale: ${currentLocale} | Auth: ${activeToken ? 'YES' : 'NO'}`);
  }

  // 4. Next.js 16 "Instant" Validation Bypass
  // If this is a prerender/validation request, we let it pass through to 
  // allow Next.js to build the 'Static Shell'. Data is still protected 
  // because the actual data fetching happens in Server Components that 
  // check for auth independently or stream behind Suspense.
  if (isPrerender || isPrefetch) {
    return response;
  }

  // 5. Auth Redirection: If unauthenticated and trying to reach Dashboard
  if (isDashboardPath && !activeToken) {
    const loginUrl = new URL(`/${currentLocale}/login`, request.url);
    // Merge headers from the intl response so the locale persists
    const redirectRes = NextResponse.redirect(loginUrl);
    response.headers.forEach((v, k) => redirectRes.headers.set(k, v));
    return redirectRes;
  }

  // 6. Role-Based Gating
  if (activeToken) {
    const payload = getJwtPayload(activeToken);
    const role = payload?.role;

    // 6a. Prevent authenticated users from visiting auth pages
    if (isAuthPath) {
      // Loop Fix: If the frontend explicitly redirected here because tokens died
      // (expired=true), we MUST let them reach the login page so they can log in again, 
      // instead of bouncing them back to a dashboard that will throw another 401.
      const isExpired = request.nextUrl.searchParams.get('expired') === 'true';
      const isLogout = request.nextUrl.searchParams.get('logout') === 'true';

      if (!isExpired && !isLogout) {
        const target = `/${currentLocale}`;
        const redirectRes = NextResponse.redirect(new URL(target, request.url));
        response.headers.forEach((v, k) => redirectRes.headers.set(k, v));
        return redirectRes;
      }
    }

    // 6b. Role boundaries
    if (normalizedPathname.startsWith('/admin') && role !== 'Admin') {
      const target = role === 'Guide' ? `/${currentLocale}` : `/${currentLocale}/login`;
      const redirectRes = NextResponse.redirect(new URL(target, request.url));
      response.headers.forEach((v, k) => redirectRes.headers.set(k, v));
      return redirectRes;
    }
    // Only restrict exact /guide or /guide/* to the Guide role. /guides is for Admin.
    if ((normalizedPathname === '/guide' || normalizedPathname.startsWith('/guide/')) && role !== 'Guide') {
      const redirectRes = NextResponse.redirect(new URL(`/${currentLocale}/`, request.url));
      response.headers.forEach((v, k) => redirectRes.headers.set(k, v));
      return redirectRes;
    }

    // Removed 6c (Root Role Redirect) because Guide now uses the unified Dashboard at `/`
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$|.*\\.webp$|favicon.ico).*)',
  ],
};

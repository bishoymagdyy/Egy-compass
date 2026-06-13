import { defineRouting } from 'next-intl/routing';

/**
 * Unified Internationalized Routing Configuration
 * 
 * Centralizing this ensures that the Server (Middleware/Proxy)
 * and Client (Navigation Hooks) always stay synchronized, 
 * preventing locale appending bugs like '/ar/fr'.
 */
export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['en', 'ar', 'fr'],
 
  // Used when no locale matches
  defaultLocale: 'en',

  // Ensure locales are always present in the URL
  localePrefix: 'always'
});

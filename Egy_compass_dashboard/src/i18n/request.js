import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Supported locales
export const locales = ['en', 'ar', 'fr'];

export default (async ({ locale }) => {
  // Defensive: Fallback to default if locale is missing or invalid during Prerender validation
  const activeLocale = locales.includes(locale) ? locale : 'en';

  return {
    locale: activeLocale,
    messages: (await import(`@/messages/${activeLocale}.json`)).default
  };
});
// Version: 1.0.3 (Standard Path: src/i18n/request.js)

"use client";

import { NextIntlClientProvider } from 'next-intl';
import { useLocaleStore } from '../stores/localeStore';
import { useEffect, useState } from 'react';

export function IntlProvider({ children, locale: initialLocale, messages }) {
  const { locale, setLocale } = useLocaleStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (initialLocale && locale !== initialLocale) {
      setLocale(initialLocale);
    }
    setMounted(true);
    // Update HTML attributes dynamically based on selected language
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale, initialLocale, setLocale]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Cairo">
      {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
    </NextIntlClientProvider>
  );
}

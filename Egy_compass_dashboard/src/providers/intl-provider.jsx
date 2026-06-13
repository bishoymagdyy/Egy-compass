"use client";

import { NextIntlClientProvider } from 'next-intl';
import { useLocaleStore } from '../stores/localeStore';
import { useEffect, useState } from 'react';

// Static imports for dictionaries
import en from '../../messages/en.json';
import ar from '../../messages/ar.json';
import fr from '../../messages/fr.json';

const dictionaries = { en, ar, fr };

export function IntlProvider({ children }) {
  const { locale } = useLocaleStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Update HTML attributes dynamically based on selected language
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <NextIntlClientProvider locale={locale} messages={dictionaries[locale]}>
      {mounted ? children : <div style={{ visibility: 'hidden' }}>{children}</div>}
    </NextIntlClientProvider>
  );
}

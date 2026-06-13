"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { Languages, Sun, Moon, HelpCircle } from "lucide-react";

import { useLocaleStore } from "@/src/stores/localeStore";

export function AuthNavBar() {
  const t = useTranslations("Auth");
  const { theme, setTheme } = useTheme();
  const currentLocale = useLocale();
  const setLocale = useLocaleStore((state) => state.setLocale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLocale = () => {
    const nextLocale = currentLocale === "en" ? "ar" : currentLocale === "ar" ? "fr" : "en";
    
    // 1. Update the Zustand store immediately so the UI Translates
    setLocale(nextLocale);
    
    // 2. Set the cookie so Next.js server knows the preference
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;

    // 3. Safely reconstruct the URL with the new locale
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const locales = ['en', 'ar', 'fr'];

    if (locales.includes(pathParts[0])) {
      pathParts[0] = nextLocale;
    } else {
      pathParts.unshift(nextLocale);
    }

    // 4. Force browser to navigate to the exact new URL
    window.location.href = '/' + pathParts.join('/') + window.location.search;
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl flex justify-between items-center px-[var(--page-px)] h-20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] border-b border-outline transition-colors duration-500 opacity-90">
      <div className="text-lg md:text-xl font-headline tracking-[0.1em] md:tracking-[0.2em] uppercase text-primary transition-colors">
        LUXOR HERITAGE
      </div>

      <div className="flex items-center gap-4">
        {/* Language Toggle */}
        <button 
          onClick={toggleLocale}
          className="text-on-background/60 hover:text-primary transition-colors flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-primary/5 border border-transparent hover:border-primary/20"
          title={t("switch_language")}
        >
          <Languages size={18} />
          <span className="text-[10px] font-mono font-bold uppercase tracking-tight">{currentLocale}</span>
        </button>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="text-on-background/60 hover:text-primary transition-colors p-2.5 rounded-full hover:bg-primary/5 border border-transparent hover:border-primary/20"
          title={t("toggle_theme")}
        >
          {mounted ? (
            theme === "dark" ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )
          ) : (
            <span className="inline-flex size-[18px] animate-pulse rounded-full bg-surface-container" aria-hidden />
          )}
        </button>

        <div className="h-6 w-[1px] bg-outline mx-2 hidden sm:block"></div>

        <button className="text-on-background/60 hover:text-primary transition-colors flex items-center gap-2 p-2" title="Help">
          <HelpCircle size={18} />
        </button>
      </div>
    </nav>
  );
}

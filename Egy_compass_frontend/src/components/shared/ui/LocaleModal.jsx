"use client";

import React, { useEffect } from "react";
import { X, Check } from "lucide-react";
import { Typography } from "./Typography";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";

import { useLocaleStore } from "@/src/stores/localeStore";

const LANGUAGES = [
  { id: "en", name: "English", icon: "🇬🇧" },
  { id: "ar", name: "Arabic", icon: "🇪🇬" },
  { id: "fr", name: "French", icon: "🇫🇷" },
];

/**
 * LocaleModal - "The Linguistic Lens"
 * 
 * V2 Optimization: Transformed from a centered modal into 
 * a premium contextual popover anchored to the header.
 */
export function LocaleModal({ isOpen, onClose, position = "bottom" }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();
  const setLocale = useLocaleStore((state) => state.setLocale);
  const t = useTranslations("Header.LocaleModal");
  const tLang = useTranslations("Languages");

  // Close on ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  const handleLocaleChange = (newLocale) => {
    // 1. Update the Zustand store immediately so the UI Translates
    setLocale(newLocale);
    
    // 2. Set the cookie so Next.js server knows the preference
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;

    // 3. Safely reconstruct the URL with the new locale
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const locales = ['en', 'ar', 'fr'];

    if (locales.includes(pathParts[0])) {
      pathParts[0] = newLocale;
    } else {
      pathParts.unshift(newLocale);
    }

    // 4. Force browser to navigate to the exact new URL
    window.location.href = '/' + pathParts.join('/') + window.location.search;
    onClose();
  };

  const positionClasses = position === "top" ? "bottom-full mb-2 origin-bottom-right" : "top-full mt-2 origin-top-right";

  return (
    <>
      {/* Popover Container (High Contrast for Light Mode) */}
      <div className={`absolute end-0 z-50 w-64 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-[0_20px_64px_rgba(0,0,0,0.12)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.6)] overflow-hidden animate-in zoom-in-95 fade-in slide-in-from-top-2 duration-200 ${positionClasses}`}>

        {/* Header */}
        <div className="px-5 pt-5 pb-3 flex justify-between items-center bg-surface-container-low/70">
          <div>
            <Typography.Headline level={4} className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              {t("protocol")}
            </Typography.Headline>
            <p className="text-[9px] text-on-surface-variant font-mono mt-0.5 uppercase tracking-widest leading-none">
              {t("linguistic_lens")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-surface-container-highest transition-colors flex items-center justify-center text-on-surface/50 hover:text-on-surface"
          >
            <X size={14} />
          </button>
        </div>

        {/* Content */}
        <div className="px-2 pb-4 pt-2">
          <div className="flex flex-col gap-1">
            {LANGUAGES.map((lang) => {
              const isActive = currentLocale === lang.id;
              return (
                <button
                  key={lang.id}
                  onClick={() => handleLocaleChange(lang.id)}
                  className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${isActive
                    ? "bg-primary/10 border border-primary/10 shadow-sm"
                    : "hover:bg-surface-container-highest transform hover:translate-x-1"
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-lg filter grayscale-[0.2] group-hover:grayscale-0 transition-all opacity-90">
                      {lang.icon}
                    </span>
                    <span className={`text-[11px] font-semibold transition-colors ${isActive ? "text-primary" : "text-on-surface dark:text-on-surface/80 group-hover:text-primary"}`}>
                      {tLang(lang.name)}
                    </span>
                  </div>

                  {isActive && (
                    <div className="text-primary pr-1">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-surface-container-lowest/50 border-t border-outline-variant/5">
          <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-center text-on-surface-variant opacity-40 leading-none">
            {t("sync_active")}
          </p>
        </div>
      </div>
    </>
  );
}

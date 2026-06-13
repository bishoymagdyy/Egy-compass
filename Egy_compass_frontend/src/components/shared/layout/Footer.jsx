"use client";

import React, { useState, useEffect } from "react";
import { Link } from "../../../i18n/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Compass, ArrowUpRight, Languages } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter, usePathname } from "@/src/i18n/navigation";
import { ThemeToggle } from "@/src/components/shared/ui/ThemeToggle";
import { useLocaleStore } from "@/src/stores/localeStore";
import { useAuthStore } from "@/src/stores/authStore";
import { Typography } from "../ui/Typography";

export default function Footer() {
  const t = useTranslations("Home.Footer");
  const { setTheme, resolvedTheme } = useTheme();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const setLocaleStore = useLocaleStore((state) => state.setLocale);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [mounted, setMounted] = useState(false);
  const [isLocaleModalOpen, setIsLocaleModalOpen] = useState(false);
  useEffect(() => setMounted(true), []);

  const switchLocale = (newLocale) => {
    // 1. Update the Zustand store immediately so the UI Translates
    setLocaleStore(newLocale);
    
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
  };

  const isDark = mounted && resolvedTheme === "dark";

  if (!mounted) return null;

  return (
    <footer className="relative bg-surface-container-lowest pt-16 pb-8 overflow-hidden transition-colors duration-300">
      
      {/* CSS for Animated Gradient Line */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes scanline {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(135%); }
        }
        .animate-scanline {
          animation: scanline 5s linear infinite;
        }
      `}} />

      {/* Animated Separator Line */}
      <div className="absolute top-0 left-0 w-full h-[1.5px] bg-outline-variant/30 overflow-hidden">
        <div className="absolute top-0 left-0 h-full w-2/3 bg-gradient-to-r from-transparent via-primary to-transparent animate-scanline" style={{ filter: "drop-shadow(0 0 4px var(--primary))" }} />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
          
          {/* ─── BRAND SECTION (5 cols) ─────────────────────────────────── */}
          <div className="md:col-span-5 flex flex-col items-start">
            <Link href="/" className="flex items-center gap-3 mb-6 group">
              <img
                src="/logo.svg"
                alt="Egy-Compass"
                className="w-12 h-12 object-contain group-hover:scale-105 transition-transform duration-500 ease-out drop-shadow-md"
              />
              <span className="font-headline text-2xl font-black tracking-widest uppercase brand-gradient-text group-hover:opacity-80 transition-opacity">
                EGY COMPASS
              </span>
            </Link>
            <Typography.Body className="font-body text-on-surface-variant text-lg leading-relaxed max-w-md mb-8">
              {t("tagline")}
            </Typography.Body>
            
            {/* Social Icons */}
            <div className="flex items-center gap-5">
              <a href="#" className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-300 hover:-translate-y-1" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-300 hover:-translate-y-1" aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-primary hover:text-on-primary hover:border-primary transition-all duration-300 hover:-translate-y-1" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
            </div>
          </div>

          {/* ─── LINKS SECTIONS (7 cols) ─────────────────────────────────── */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10">
            
            {/* Explore Group */}
            <div className="flex flex-col gap-4">
              <Typography.Headline level={4} className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-primary">
                {t("explore")}
              </Typography.Headline>
              <nav className="flex flex-col gap-3">
                <Link href="/" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                  <span className="relative overflow-hidden">
                    {t("home")}
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-300" />
                  </span>
                  <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 -translate-y-1 transition-all" />
                </Link>
                <Link href="/explore" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                  <span className="relative overflow-hidden">
                    {t("landmarks")}
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-300" />
                  </span>
                  <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 -translate-y-1 transition-all" />
                </Link>
              </nav>
            </div>

            {/* Account Group */}
            <div className="flex flex-col gap-4">
              <Typography.Headline level={4} className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-primary">
                {t("account")}
              </Typography.Headline>
              <nav className="flex flex-col gap-3">
                {isAuthenticated ? (
                  <Link href="/profile" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                    <span className="relative overflow-hidden">
                      {t("dashboard", { defaultValue: "Dashboard" })}
                      <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-300" />
                    </span>
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                      <span className="relative overflow-hidden">
                        {t("login")}
                        <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-300" />
                      </span>
                    </Link>
                    <Link href="/register" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                      <span className="relative overflow-hidden">
                        {t("register")}
                        <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-[101%] group-hover:translate-x-0 transition-transform duration-300" />
                      </span>
                    </Link>
                  </>
                )}
              </nav>
            </div>

            {/* Preferences Group */}
            <div className="flex flex-col gap-4 col-span-2 sm:col-span-1">
              <Typography.Headline level={4} className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-primary">
                {t("preferences")}
              </Typography.Headline>
              
              <div className="flex items-center gap-3">
                {/* Theme Toggle Component */}
                <div className="bg-surface-container rounded-xl border border-outline-variant shadow-sm flex items-center justify-center">
                  <ThemeToggle className="hover:bg-primary/10 text-on-surface-variant hover:text-primary w-11 h-11" />
                </div>

                {/* Language Toggles */}
                <div className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-container border border-outline-variant h-11">
                  {['en', 'ar', 'fr'].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => switchLocale(lang)}
                      className={`h-full rounded-lg font-mono text-[10px] font-bold uppercase transition-all flex items-center justify-center ${
                        locale === lang 
                          ? "bg-primary text-on-primary shadow-sm" 
                          : "text-on-surface-variant hover:bg-surface-container-highest hover:text-on-background"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ─── BOTTOM BAR ──────────────────────────────────────────────── */}
        <div className="pt-6 border-t border-outline-variant flex flex-col md:flex-row items-center justify-between gap-4">
          <Typography.Body className="font-mono text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
            {t("copyright")}
          </Typography.Body>
          <div className="flex items-center gap-8">
            <Link href="/privacy" className="font-mono text-[10px] uppercase tracking-[0.2em] text-on-surface-variant hover:text-primary transition-colors">{t("privacy")}</Link>
            <Link href="/terms" className="font-mono text-[10px] uppercase tracking-[0.2em] text-on-surface-variant hover:text-primary transition-colors">{t("terms")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { AuthNavBar } from "@/src/components/shared/auth/AuthNavBar";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";

export function AuthLayout({ children }) {
  const t = useTranslations("UserAuth.layout");
  return (
    <div className="min-h-screen relative flex flex-col bg-background text-on-surface font-body selection:bg-primary/30">
      {/* Background Image Layer */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none transition-all duration-500">
        {/* Dark mode: cinematic night shot */}
        <div className="absolute inset-0 theme-img-dark">
          <img
            alt="Pyramids at Night"
            className="w-full h-full object-cover object-[center_55%] absolute inset-0 grayscale-[15%] contrast-[1.15]"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAeELRE5pQBERqKAjCT00jfam5xU1k0G8P1YBhcbWM4VTEaY6tmGZ_-N2SmDW9bedxhYv1ZGmwZW7Jy2MKaVGVmnHWN9xDhCoZJNjhdExe1JiSjV5XjEND88FUo6nN_rzdnEZjFZz9FAAPHyhLQ7wBCN2uxp9KsuNSazoGOkVfyNtuaNbRg9VF8ZrKif0gbQY4wn18l0wHgUkDxdYAagvHByB537__lbM54-jKjEqUDFGi66mhS_irBIzDVoR-2a0CWbq059JSJmSNT"
          />
          <div className="absolute inset-0" style={{ background: "rgba(8,7,6,0.65)" }} />
        </div>

        {/* Light mode: user's custom daytime image */}
        <div className="absolute inset-0 theme-img-light">
          <img
            alt="Pyramids Daytime"
            className="w-full h-full object-cover object-[center_57%] absolute inset-0 opacity-90"
            src="/landmarks/morning_pyramids_auth_bg_hq_v2.png"
          />
        </div>
      </div>

      {/* Main Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <AuthNavBar />

        {/* Center Canvas */}
        <main className="flex-grow flex items-center justify-center px-6 py-24 md:py-32">
          <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
            {children}
          </div>
        </main>

        {/* Technical Footer */}
        <footer className="w-full px-8 py-6 flex flex-col sm:flex-row justify-between items-center text-on-surface-variant border-t border-outline/10 bg-surface-lowest/20 backdrop-blur-md transition-colors duration-500">
          <div className="flex items-center gap-2 mb-4 sm:mb-0">
            <svg className="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <Typography.HeaderMono className="text-on-surface-variant opacity-80 normal-case">{t("lat")}</Typography.HeaderMono>
          </div>
          <Typography.HeaderMono className="text-on-surface-variant opacity-60 text-center">
            {t("copyright")}
          </Typography.HeaderMono>
        </footer>
      </div>
    </div>
  );
}

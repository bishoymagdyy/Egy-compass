"use client";

import React from "react";
import { useTranslations } from "next-intl";

export function AuthFooter() {
  const t = useTranslations("Auth");

  return (
    <footer className="bg-background w-full py-12 relative z-10 border-t border-outline transition-colors duration-500 mt-auto">
      <div className="flex flex-col items-center gap-6 w-full max-w-7xl mx-auto px-(--page-px)">
        <div className="text-primary font-headline tracking-[0.15em] uppercase text-sm">
          {t("login_subtitle")}
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          <a href="#" className="text-[10px] font-label tracking-widest uppercase text-on-background/60 hover:text-primary underline-offset-4 underline transition-opacity">
            {t("security_protocol")}
          </a>
          <a href="#" className="text-[10px] font-label tracking-widest uppercase text-on-background/60 hover:text-primary underline-offset-4 underline transition-opacity">
            {t("privacy")}
          </a>
          <a href="#" className="text-[10px] font-label tracking-widest uppercase text-on-background/60 hover:text-primary underline-offset-4 underline transition-opacity">
            {t("terms")}
          </a>
        </div>
        <p className="text-[10px] font-mono tracking-widest uppercase text-on-background/30 text-center">
          © {new Date().getFullYear()} {t("login_subtitle")}. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}

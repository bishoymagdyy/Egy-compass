"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/src/i18n/navigation";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";

export function NotFound() {
  const t = useTranslations("Errors");
  const router = useRouter();

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden bg-background">
      {/* Cinematic Overlays Removed to ensure a clean, tint-free experience */}

      {/* Content Canvas */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center">

        {/* Technical Metadata Badge (Neutralized for Light Mode) */}
        <div className="mb-8 flex items-center gap-4 bg-surface-container-high/40 dark:bg-surface-container-high/40 backdrop-blur-md px-4 py-2 rounded-lg border border-outline-variant/15 dark:border-outline-variant/15">
          <span className="font-mono text-[10px] tracking-tighter text-on-surface/60 dark:text-primary/80 uppercase">Error Code: 0x0404</span>
          <div className="w-[1px] h-4 bg-outline-variant/30"></div>
          <span className="font-mono text-[10px] tracking-tighter text-on-surface/60 dark:text-primary/80 uppercase">Coordinate: 25.7449° N, 32.6105° E</span>
        </div>

        {/* Main Heading (Deep Bronze in Light mode) */}
        <h1 className="font-headline text-5xl md:text-8xl font-bold text-[#3e2c00] dark:text-primary mb-6 tracking-tight leading-none">
          {t("not_found_title")}
        </h1>

        {/* Narrative Message */}
        <div className="max-w-xl mx-auto space-y-4 mb-12">
          <p className="text-xl md:text-2xl text-on-surface-variant dark:text-on-surface-variant font-light leading-relaxed">
            {t("not_found_subtitle")}
          </p>
          <div className="h-[1px] w-12 bg-[#3e2c00]/20 dark:bg-primary/40 mx-auto"></div>
        </div>

        {/* Action Button */}
        <Button
          size="lg"
          onClick={() => router.push("/")}
          className="group px-8 py-4 bg-[#3e2c00] dark:bg-gradient-to-br dark:from-primary dark:to-primary-container text-white dark:text-on-primary-container font-medium rounded-md shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center gap-3"
        >
          <LayoutDashboard className="w-5 h-5 transition-transform group-hover:scale-110" />
          <span className="tracking-wide">{t("return_dashboard")}</span>
        </Button>

        {/* Asymmetric Bento-Lite Detail (Warmer Neutrals) */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
          <div className="bg-[#f5f3ef] dark:bg-surface-container-low/50 backdrop-blur-sm p-6 text-left rounded-xl border-l-2 border-[#3e2c00]/10 dark:border-primary/20">
            <span className="font-mono text-[10px] uppercase text-[#3e2c00]/60 dark:text-primary tracking-widest block mb-2">{t("cards.last_known_title")}</span>
            <p className="text-sm text-on-surface/70">{t("cards.last_known_val")}</p>
          </div>
          <div className="bg-[#f5f3ef] dark:bg-surface-container-low/50 backdrop-blur-sm p-6 text-left rounded-xl border-l-2 border-[#3e2c00]/10 dark:border-primary/20">
            <span className="font-mono text-[10px] uppercase text-[#3e2c00]/60 dark:text-primary tracking-widest block mb-2">{t("cards.relic_status_title")}</span>
            <p className="text-sm text-on-surface/70">{t("cards.relic_status_val")}</p>
          </div>
          <div className="bg-[#f5f3ef] dark:bg-surface-container-low/50 backdrop-blur-sm p-6 text-left rounded-xl border-l-2 border-[#3e2c00]/10 dark:border-primary/20">
            <span className="font-mono text-[10px] uppercase text-[#3e2c00]/60 dark:text-primary tracking-widest block mb-2">{t("cards.recovery_title")}</span>
            <p className="text-sm text-on-surface/70">{t("cards.recovery_val")}</p>
          </div>
        </div>
      </div>

      {/* Aesthetic Footer Detail */}
      <div className="fixed bottom-12 left-0 w-full flex justify-center pointer-events-none opacity-20">
        <div className="flex items-center gap-3">
          <div className="h-[1px] w-8 bg-outline-variant" />
          <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-on-surface">
            Egy-Compass Heritage Core
          </span>
          <div className="h-[1px] w-8 bg-outline-variant" />
        </div>
      </div>
    </main>
  );
}

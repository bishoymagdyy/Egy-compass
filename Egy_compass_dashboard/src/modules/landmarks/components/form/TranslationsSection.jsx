import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Input } from "@/src/components/shared/ui/Input";
import { cn } from "@/src/utils/cn";

export function TranslationsSection({ register, errors, watch }) {
  const t = useTranslations("Landmarks.form");
  const [activeTab, setActiveTab] = useState("EN");
  const languages = ["EN", "AR", "FR"];

  const translationIndexByLang = useMemo(
    () => ({
      EN: 0,
      AR: 1,
      FR: 2,
    }),
    []
  );

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-2 p-1.5 bg-surface-container rounded-xl border border-outline-variant/10 w-fit">
        {languages.map(lang => (
          <button
            key={lang}
            type="button"
            onClick={() => setActiveTab(lang)}
            aria-pressed={activeTab === lang}
            className={cn(
              "px-5 py-2 rounded-lg text-[10px] font-mono uppercase tracking-[0.2em] transition-all",
              activeTab === lang 
                ? "bg-primary text-on-primary shadow-sm" 
                : "text-on-surface/40 hover:text-on-surface/60"
            )}
          >
            {lang === "EN" ? "English" : lang === "AR" ? "العربية" : "Français"}
          </button>
        ))}
      </div>

      <div key={activeTab} className="space-y-6 animate-in fade-in duration-300 rounded-2xl border border-outline-variant/10 bg-surface-container/40 p-5">
        {(() => {
          const lang = activeTab;
          const langIndex = translationIndexByLang[lang];

          return (
            <div key={lang} className="space-y-6">
              <input type="hidden" {...register(`translations.${langIndex}.languageCode`)} />

              <div className="space-y-1.5">
                <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
                  {t("localized_name")} ({lang})
                </Typography.Body>
                <Input
                  {...register(`translations.${langIndex}.localizedName`)}
                  placeholder={`${t("name_placeholder")} (${lang})`}
                  className={cn(
                    "h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30",
                    errors.translations?.[langIndex]?.localizedName && "border-error/50 focus:border-error"
                  )}
                  dir={lang === "AR" ? "rtl" : "ltr"}
                />
              </div>

              <div className="space-y-1.5">
                <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
                  {t("localized_desc")} ({lang})
                </Typography.Body>
                <textarea
                  {...register(`translations.${langIndex}.localizedDescription`)}
                  rows={4}
                  placeholder="Provide a detailed historical context..."
                  className={cn(
                    "w-full px-4 py-3 rounded-xl bg-surface-container-high border border-outline-variant/10 focus:border-primary/30 transition-all outline-none resize-none text-sm",
                    errors.translations?.[langIndex]?.localizedDescription && "border-error/50 focus:border-error"
                  )}
                  dir={lang === "AR" ? "rtl" : "ltr"}
                />
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

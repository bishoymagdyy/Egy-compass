import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Input } from "@/src/components/shared/ui/Input";
import { cn } from "@/src/utils/cn";

export function ItineraryTranslations({ register, errors }) {
  const t = useTranslations("Itineraries.form");
  const [activeTab, setActiveTab] = useState("EN");
  const languages = ["EN", "AR", "FR"];

  return (
    <div className="space-y-6">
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

      <div className="space-y-6 animate-in fade-in duration-300 rounded-2xl border border-outline-variant/10 bg-surface-container/40 p-5">
        {activeTab === "EN" && (
          <div className="space-y-4 animate-in fade-in">
            <Input
              label={t("title", { defaultValue: "Title" }) + " (EN)"}
              placeholder={t("titlePlaceholder", { defaultValue: "Enter itinerary title" })}
              {...register("title")}
              error={errors?.title?.message}
            />
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-on-surface/60">
                {t("description", { defaultValue: "Description" }) + " (EN)"}
              </label>
              <textarea
                rows={4}
                {...register("description")}
                className="w-full rounded-md bg-surface-container-high border border-outline-variant/15 p-3 text-sm focus:border-primary/30 outline-none resize-y"
                placeholder={t("descriptionPlaceholder", { defaultValue: "Add a short description..." })}
              />
              {errors?.description?.message && (
                <p className="text-[11px] text-error">{errors.description.message}</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "AR" && (
          <div className="space-y-4 animate-in fade-in">
            <input type="hidden" {...register("translations.0.languageCode")} value="AR" />
            <Input
              label={t("title_ar", { defaultValue: "Title (AR)" })}
              placeholder={t("titlePlaceholder_ar", { defaultValue: "Enter Arabic title..." })}
              {...register("translations.0.localizedTitle")}
              dir="rtl"
            />
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-on-surface/60 text-right block w-full">
                {t("description_ar", { defaultValue: "Description (AR)" })}
              </label>
              <textarea
                rows={4}
                {...register("translations.0.localizedDescription")}
                className="w-full rounded-md bg-surface-container-high border border-outline-variant/15 p-3 text-sm focus:border-primary/30 outline-none resize-y"
                placeholder={t("descriptionPlaceholder_ar", { defaultValue: "Add an Arabic description..." })}
                dir="rtl"
              />
            </div>
          </div>
        )}

        {activeTab === "FR" && (
          <div className="space-y-4 animate-in fade-in">
            <input type="hidden" {...register("translations.1.languageCode")} value="FR" />
            <Input
              label={t("title_fr", { defaultValue: "Title (FR)" })}
              placeholder={t("titlePlaceholder_fr", { defaultValue: "Enter French title..." })}
              {...register("translations.1.localizedTitle")}
            />
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-on-surface/60">
                {t("description_fr", { defaultValue: "Description (FR)" })}
              </label>
              <textarea
                rows={4}
                {...register("translations.1.localizedDescription")}
                className="w-full rounded-md bg-surface-container-high border border-outline-variant/15 p-3 text-sm focus:border-primary/30 outline-none resize-y"
                placeholder={t("descriptionPlaceholder_fr", { defaultValue: "Add a French description..." })}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

export function ApplyGuideTranslations({ formData, handleTranslationChange, handleChange, errors }) {
  const t = useTranslations("Guides.Apply.form");
  const [activeTab, setActiveTab] = useState("EN");
  const languages = ["EN", "AR", "FR"];

  return (
    <div className="space-y-6">
      <Typography.Label className="text-on-surface">{t("bio_translations_title", { defaultValue: "Bio & Translations" })}</Typography.Label>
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
          <div className="space-y-2 animate-in fade-in">
            <Typography.Body className="text-xs text-on-surface-variant">
              {t("primary_bio_desc", { defaultValue: "This is your primary public bio. It must be at least 50 characters." })}
            </Typography.Body>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder={t("bio_placeholder", { defaultValue: "Biography..." })}
              className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50 transition-colors resize-y"
            />
            {errors.bio && <Typography.Body className="text-error text-xs">{errors.bio}</Typography.Body>}
          </div>
        )}

        {activeTab === "AR" && (
          <div className="space-y-2 animate-in fade-in">
            <Typography.Body className="text-xs text-on-surface-variant text-right block w-full">
              {t("bio_ar_title", { defaultValue: "Arabic Biography (Optional)" })}
            </Typography.Body>
            <textarea
              value={formData.translations[0]?.localizedBio || ""}
              onChange={(e) => handleTranslationChange(0, e.target.value)}
              placeholder={t("bio_ar_placeholder", { defaultValue: "Biography (Optional)..." })}
              className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y"
              dir="rtl"
            />
          </div>
        )}

        {activeTab === "FR" && (
          <div className="space-y-2 animate-in fade-in">
            <Typography.Body className="text-xs text-on-surface-variant">
              {t("bio_fr_title", { defaultValue: "French Biography (Optional)" })}
            </Typography.Body>
            <textarea
              value={formData.translations[1]?.localizedBio || ""}
              onChange={(e) => handleTranslationChange(1, e.target.value)}
              placeholder={t("bio_fr_placeholder", { defaultValue: "Biography (Optional)..." })}
              className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y"
            />
          </div>
        )}
      </div>
    </div>
  );
}

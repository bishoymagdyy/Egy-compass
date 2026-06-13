import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@/src/components/shared/ui/Dialog";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Loader2, Globe } from "lucide-react";
import { cn } from "@/src/utils/cn";

export function EditGuideTranslationsModal({ isOpen, onClose, profile, onSave, isPending }) {
  const t = useTranslations("GuideProfile.edit_modal");
  const [activeTab, setActiveTab] = useState("EN");
  const languages = ["EN", "AR", "FR"];

  const [formData, setFormData] = useState({
    bio: "",
    translations: [
      { languageCode: "AR", localizedBio: "" },
      { languageCode: "FR", localizedBio: "" }
    ]
  });

  useEffect(() => {
    if (profile && isOpen) {
      const arTrans = profile.translations?.find(t => t.languageCode === "AR");
      const frTrans = profile.translations?.find(t => t.languageCode === "FR");

      setFormData({
        bio: profile.bio || "",
        translations: [
          { languageCode: "AR", localizedBio: arTrans?.localizedBio || "" },
          { languageCode: "FR", localizedBio: frTrans?.localizedBio || "" }
        ]
      });
      setActiveTab("EN");
    }
  }, [profile, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, bio: e.target.value });
  };

  const handleTranslationChange = (index, value) => {
    const newTranslations = [...formData.translations];
    newTranslations[index].localizedBio = value;
    setFormData({ ...formData, translations: newTranslations });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose} title={t("title", { defaultValue: "Edit Biography & Translations" })}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Typography.Body className="text-sm text-on-surface/70">
          {t("subtitle", { defaultValue: "Update the public biography in multiple languages." })}
        </Typography.Body>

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

        <div className="space-y-6 animate-in fade-in duration-300 rounded-2xl border border-outline-variant/10 bg-surface-container/40 p-5 min-h-[200px]">
          {activeTab === "EN" && (
            <div className="space-y-2 animate-in fade-in">
              <Typography.Body className="text-xs font-bold text-on-surface uppercase tracking-widest mb-2">
                {t("primary_bio", { defaultValue: "Primary Bio (English)" })}
              </Typography.Body>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder={t("primary_bio_placeholder", { defaultValue: "Write your biography here..." })}
                className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y"
              />
            </div>
          )}

          {activeTab === "AR" && (
            <div className="space-y-2 animate-in fade-in">
              <Typography.Body className="text-xs font-bold text-on-surface uppercase tracking-widest mb-2 text-right block w-full">
                {t("bio_ar", { defaultValue: "Arabic Biography" })}
              </Typography.Body>
              <textarea
                value={formData.translations[0]?.localizedBio || ""}
                onChange={(e) => handleTranslationChange(0, e.target.value)}
                placeholder={t("bio_ar_placeholder", { defaultValue: "Arabic Biography..." })}
                className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y"
                dir="rtl"
              />
            </div>
          )}

          {activeTab === "FR" && (
            <div className="space-y-2 animate-in fade-in">
              <Typography.Body className="text-xs font-bold text-on-surface uppercase tracking-widest mb-2">
                {t("bio_fr", { defaultValue: "French Biography" })}
              </Typography.Body>
              <textarea
                value={formData.translations[1]?.localizedBio || ""}
                onChange={(e) => handleTranslationChange(1, e.target.value)}
                placeholder={t("bio_fr_placeholder", { defaultValue: "French Biography..." })}
                className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/10">
          <Button variant="outline" type="button" onClick={onClose} disabled={isPending}>
            {t("cancel", { defaultValue: "Cancel" })}
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> {t("saving", { defaultValue: "Saving..." })}</span>
            ) : (
              t("save", { defaultValue: "Save Translations" })
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

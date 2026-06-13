"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/src/i18n/navigation";
import { X } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { MultiSelect } from "@/src/components/shared/ui/MultiSelect";
import { Typography } from "@/src/components/shared/ui/Typography";
import { toast } from "sonner";
import { useApplyGuide } from "../hooks/useGuide";
import { ApplyGuideTranslations } from "./ApplyGuideTranslations";

export default function ApplyGuideForm() {
  const t = useTranslations("Guides.Apply.form");
  const tLoc = useTranslations("Locations");
  const tLang = useTranslations("Languages");
  const router = useRouter();
  const { mutate: applyGuide, isPending } = useApplyGuide();

  const CITIES = [
    "Cairo", "Giza", "Luxor", "Aswan", "Alexandria", 
    "Hurghada", "Sharm El-Sheikh", "Dahab", "Marsa Alam", 
    "Siwa", "Fayoum", "Minya", "Port Said", "Ismailia", "Suez"
  ];

  const LANGUAGES = [
    "English", "Arabic", "French", "German", 
    "Spanish", "Italian", "Russian", "Chinese", "Japanese"
  ];

  const [formData, setFormData] = useState({
    bio: "",
    translations: [
      { languageCode: "AR", localizedBio: "" },
      { languageCode: "FR", localizedBio: "" }
    ],
    languagesSpoken: [],
    hourlyRate: "",
    availableCities: [],
    licenseInfo: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // clear error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleTranslationChange = (index, value) => {
    setFormData((prev) => {
      const newTranslations = [...prev.translations];
      newTranslations[index].localizedBio = value;
      return { ...prev, translations: newTranslations };
    });
  };

  const removeCity = (cityToRemove) => {
    setFormData((prev) => ({
      ...prev,
      availableCities: prev.availableCities.filter((c) => c !== cityToRemove),
    }));
  };

  const removeLanguage = (langToRemove) => {
    setFormData((prev) => ({
      ...prev,
      languagesSpoken: prev.languagesSpoken.filter((l) => l !== langToRemove),
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (formData.bio.trim().length < 50) {
      newErrors.bio = "Bio must be at least 50 characters.";
    }
    if (formData.languagesSpoken.length === 0) {
      newErrors.languagesSpoken = "Please select at least one language.";
    }
    if (!formData.hourlyRate || isNaN(formData.hourlyRate) || Number(formData.hourlyRate) <= 0) {
      newErrors.hourlyRate = "Please enter a valid positive hourly rate.";
    }
    if (formData.availableCities.length === 0) {
      newErrors.availableCities = "Please select at least one city.";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // format data for API
    const payload = {
      bio: formData.bio.trim(),
      languagesSpoken: formData.languagesSpoken,
      hourlyRate: Number(formData.hourlyRate),
      availableCities: formData.availableCities,
      licenseInfo: formData.licenseInfo.trim() || undefined,
      translations: formData.translations.filter(t => t.localizedBio.trim().length > 0)
    };

    applyGuide(payload, {
      onSuccess: () => {
        toast.success(t("success_msg"));
        router.push("/profile");
      },
      onError: (err) => {
        const errorMsg = err.response?.data?.message || t("error_msg");
        toast.error(errorMsg);
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
      <ApplyGuideTranslations 
        formData={formData} 
        handleTranslationChange={handleTranslationChange}
        handleChange={handleChange}
        errors={errors}
      />

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex flex-col gap-1.5 flex-1">
          <Typography.Label className="text-on-surface">{t("languages_label")}</Typography.Label>
          <MultiSelect
            name="languagesSpoken"
            value={formData.languagesSpoken}
            onChange={handleChange}
            placeholder={t("languages_placeholder")}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{tLang(lang)}</option>
            ))}
          </MultiSelect>

          {/* Selected Languages Chips */}
          {formData.languagesSpoken.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.languagesSpoken.map((lang) => (
                <div 
                  key={lang} 
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider"
                >
                  {tLang(lang)}
                  <button
                    type="button"
                    onClick={() => removeLanguage(lang)}
                    className="hover:bg-primary/20 p-0.5 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {errors.languagesSpoken && <Typography.Body className="text-error text-xs">{errors.languagesSpoken}</Typography.Body>}
        </div>
        <div className="flex flex-col gap-1.5 flex-1">
          <Input
            label={t("hourly_rate_label")}
            name="hourlyRate"
            type="number"
            min="1"
            value={formData.hourlyRate}
            onChange={handleChange}
            placeholder={t("hourly_rate_placeholder")}
            error={errors.hourlyRate}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Typography.Label className="text-on-surface">{t("cities_label")}</Typography.Label>
        <MultiSelect
          name="availableCities"
          value={formData.availableCities}
          onChange={handleChange}
          placeholder={t("cities_placeholder")}
        >
          {CITIES.map((city) => (
            <option key={city} value={city}>{tLoc(city)}</option>
          ))}
        </MultiSelect>

        {/* Selected Cities Chips */}
        {formData.availableCities.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.availableCities.map((city) => (
              <div 
                key={city} 
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider"
              >
                {tLoc(city)}
                <button
                  type="button"
                  onClick={() => removeCity(city)}
                  className="hover:bg-primary/20 p-0.5 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {errors.availableCities && <Typography.Body className="text-error text-xs">{errors.availableCities}</Typography.Body>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Input
          label={t("license_label")}
          name="licenseInfo"
          value={formData.licenseInfo}
          onChange={handleChange}
          placeholder={t("license_placeholder")}
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-4 h-14 text-lg rounded-xl shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all w-full md:w-auto md:px-12 md:self-end"
      >
        {isPending ? t("submitting_btn") : t("submit_btn")}
      </Button>
    </form>
  );
}

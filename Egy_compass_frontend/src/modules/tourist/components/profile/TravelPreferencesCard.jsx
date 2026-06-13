import React, { useState, useEffect } from "react";
import { Compass, Sparkles } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useUpdatePreferences } from "../../hooks/useTourist";
import { Button } from "@/src/components/shared/ui/Button";

export function TravelPreferencesCard({ preferences = [], t }) {
  const PREFERENCE_OPTIONS = [
    { id: "history", label: t("pref_history", { defaultValue: "Ancient History" }) },
    { id: "culture", label: t("pref_culture", { defaultValue: "Local Culture" }) },
    { id: "adventure", label: t("pref_adventure", { defaultValue: "Adventure" }) },
    { id: "luxury", label: t("pref_luxury", { defaultValue: "Luxury" }) },
    { id: "budget", label: t("pref_budget", { defaultValue: "Budget-Friendly" }) },
    { id: "solo", label: t("pref_solo", { defaultValue: "Solo Travel" }) },
    { id: "family", label: t("pref_family", { defaultValue: "Family Friendly" }) },
    { id: "nature", label: t("pref_nature", { defaultValue: "Nature & Wildlife" }) },
    { id: "food", label: t("pref_food", { defaultValue: "Culinary" }) },
    { id: "relaxed", label: t("pref_relaxed", { defaultValue: "Relaxed Pace" }) },
  ];
  const [selectedPrefs, setSelectedPrefs] = useState(preferences);
  const { mutate: updatePreferences, isPending } = useUpdatePreferences();

  useEffect(() => {
    setSelectedPrefs(preferences);
  }, [preferences]);

  const togglePreference = (prefId) => {
    setSelectedPrefs(prev => 
      prev.includes(prefId) 
        ? prev.filter(id => id !== prefId)
        : [...prev, prefId]
    );
  };

  const handleSave = () => {
    updatePreferences(selectedPrefs);
  };

  return (
    <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-sm relative overflow-hidden flex flex-col h-full">
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/5 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="flex justify-between items-center mb-6 z-10">
        <Typography.HeaderMono className="text-[11px] text-primary tracking-widest uppercase font-bold flex items-center gap-2">
          <Compass size={14} /> {t("travel_dna", { defaultValue: "Your Travel DNA" })}
        </Typography.HeaderMono>
        <Sparkles size={16} className="text-secondary/50" />
      </div>

      <Typography.Body className="text-on-surface/80 leading-relaxed text-sm mb-8 z-10">
        {t("preferences_desc", { defaultValue: "Select the experiences that resonate with you to help us personalize your journey through Egypt." })}
      </Typography.Body>

      <div className="flex flex-wrap gap-3 z-10 mb-8 flex-grow">
        {PREFERENCE_OPTIONS.map((pref) => {
          const isSelected = selectedPrefs.includes(pref.id);
          return (
            <button
              key={pref.id}
              onClick={() => togglePreference(pref.id)}
              className={`px-4 py-2 rounded-full text-xs font-mono tracking-widest uppercase font-bold transition-all border ${
                isSelected 
                  ? "bg-primary/10 text-primary border-primary shadow-[0_0_15px_rgba(var(--color-primary),0.2)]" 
                  : "bg-surface-container-high text-on-surface/50 border-outline-variant/20 hover:border-primary/50 hover:text-on-surface"
              }`}
            >
              {pref.label}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end z-10 mt-auto pt-4 border-t border-outline-variant/10">
        <Button 
          onClick={handleSave} 
          disabled={isPending}
          className="rounded-xl px-8"
        >
          {isPending 
            ? t("saving", { defaultValue: "Saving..." }) 
            : t("save_preferences", { defaultValue: "Save Preferences" })
          }
        </Button>
      </div>
    </div>
  );
}

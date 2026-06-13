"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { X, MapPin, Languages, DollarSign, CheckCircle2, Circle } from "lucide-react";
import { FilterAccordion } from "@/src/components/shared/ui/FilterAccordion";

const CITIES = ["Cairo", "Luxor", "Aswan", "Alexandria"];
const LANGUAGES = ["English", "Arabic", "French", "German", "Spanish", "Italian"];

export default function GuideSidebar({ filters, onFilterChange, totalResults, isLoading, onClose }) {
  const t = useTranslations("Guides.Directory");
  const tFilters = useTranslations("Guides.Directory.Filters");
  const tLocations = useTranslations("Locations");
  const tLangs = useTranslations("Languages");

  const setCity = (cityValue) => onFilterChange({ city: cityValue === filters.city ? "" : cityValue });
  const setLanguage = (langValue) => onFilterChange({ language: langValue === filters.language ? "" : langValue });
  const setMaxRate = (val) => onFilterChange({ maxRate: val });

  const hasActiveFilters = filters.city || filters.language || filters.maxRate;
  const clearAll = () => onFilterChange({ city: "", language: "", maxRate: "" });

  return (
    <aside className="w-full flex flex-col font-body bg-background min-h-full pb-10">
      {/* Header */}
      <div className="flex flex-col gap-1 px-6 py-6 border-b border-outline-variant/10 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-primary tracking-wide">{tFilters("filters_title", { defaultValue: "Filters" })}</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={clearAll}
              disabled={!hasActiveFilters}
              className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                hasActiveFilters 
                  ? "text-primary hover:text-primary/80" 
                  : "text-on-surface-variant/30 cursor-not-allowed"
              }`}
            >
              {tFilters("clear_filters", { defaultValue: "CLEAR ALL" }).toUpperCase()}
            </button>
            {onClose && (
              <button 
                onClick={onClose}
                className="lg:hidden text-on-surface-variant hover:text-primary transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
        {!isLoading && (
          <p className="text-[10px] font-mono font-bold text-on-surface-variant/80 uppercase tracking-widest">
            {t("showing_results", { count: totalResults })}
          </p>
        )}
      </div>

      {/* Location Accordion */}
      <FilterAccordion title={tFilters("location_label", { defaultValue: "Location" })} isOpenDefault={true}>
        <button
          onClick={() => setCity("")}
          className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
            !filters.city
              ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
              : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
          }`}
        >
          <MapPin size={18} className="opacity-80 stroke-[1.5]" />
          {tFilters("all_cities", { defaultValue: "All Cities" })}
        </button>
        {CITIES.map((c) => (
          <button
            key={c}
            onClick={() => setCity(c)}
            className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
              filters.city === c
                ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
                : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
            }`}
          >
            <MapPin size={18} className="opacity-80 stroke-[1.5]" />
            {tLocations(c, { defaultValue: c })}
          </button>
        ))}
      </FilterAccordion>

      {/* Language Accordion */}
      <FilterAccordion title={tFilters("language_label", { defaultValue: "Language" })} isOpenDefault={false}>
        <button
          onClick={() => setLanguage("")}
          className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
            !filters.language
              ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
              : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
          }`}
        >
          <Languages size={18} className="opacity-80 stroke-[1.5]" />
          {tFilters("all_languages", { defaultValue: "All Languages" })}
        </button>
        {LANGUAGES.map((l) => (
          <button
            key={l}
            onClick={() => setLanguage(l)}
            className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
              filters.language === l
                ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
                : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
            }`}
          >
            <Languages size={18} className="opacity-80 stroke-[1.5]" />
            {tLangs(l, { defaultValue: l })}
          </button>
        ))}
      </FilterAccordion>

      {/* Hourly Rate Filter */}
      <div className="px-6 py-6 border-t border-outline-variant/10">
        <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-4 block">
          {tFilters("max_rate_label", { defaultValue: "Max Hourly Rate (EGP)" })}
        </label>
        <div className="flex flex-col gap-3">
          {[50, 100, 200, 500].map((rate) => (
            <button
              key={rate}
              onClick={() => setMaxRate(filters.maxRate === String(rate) ? "" : String(rate))}
              className="flex items-center gap-3 text-[13px] text-on-surface-variant hover:text-on-surface transition-colors group"
            >
              {filters.maxRate === String(rate) ? (
                <CheckCircle2 size={18} className="text-primary fill-primary/20" />
              ) : (
                <Circle size={18} className="text-on-surface-variant/30 group-hover:text-on-surface-variant/60 stroke-[1.5]" />
              )}
              <span className={filters.maxRate === String(rate) ? "text-on-surface font-medium" : ""}>
                {tFilters("up_to_rate", { rate, defaultValue: `Up to ${rate} EGP/hr` })}
              </span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

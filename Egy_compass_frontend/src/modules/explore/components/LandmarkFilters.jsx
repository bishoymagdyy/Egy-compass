"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X, CheckCircle2, Circle, Landmark, Mountain, Sparkles, Palmtree, Waves, Compass, ChevronDown, ChevronUp, MapPin } from "lucide-react";

const TAGS = [
  { value: "ancient", label: "Ancient Wonders", icon: Landmark },
  { value: "islamic", label: "Islamic Heritage", icon: Compass },
  { value: "modern",  label: "Modern Marvels", icon: Sparkles },
  { value: "nature",  label: "Natural Escapes", icon: Mountain },
  { value: "coastal", label: "Coastal Retreats", icon: Waves },
];

const CITIES = ["cairo", "luxor", "aswan", "alexandria", "hurghada"];

const SORT_OPTIONS = [
  { value: "averageRating:desc", label: "Highest Rated", labelKey: "sort_rating" },
  { value: "ticketPrice:asc",    label: "Price: Low to High", labelKey: "sort_price_asc" },
  { value: "ticketPrice:desc",   label: "Price: High to Low", labelKey: "sort_price_desc" },
  { value: "createdAt:desc",     label: "Newest First", labelKey: "sort_newest" },
];

import { FilterAccordion } from "@/src/components/shared/ui/FilterAccordion";

export default function LandmarkSidebar({ filters, onFilterChange, totalResults, isLoading, onClose }) {
  const t = useTranslations("Explore.Browse");
  const tTags = useTranslations("Explore.Tags");

  const setTag = (tagValue) => onFilterChange({ tag: tagValue === filters.tag ? "" : tagValue, page: 1 });
  const setCity = (cityValue) => onFilterChange({ city: cityValue === filters.city ? "" : cityValue, page: 1 });
  const setSort = (val) => {
    const [sort, order] = val.split(":");
    onFilterChange({ sort, order, page: 1 });
  };

  const hasActiveFilters = filters.tag || filters.city || filters.search;
  const clearAll = () => onFilterChange({ tag: "", city: "", search: "", sort: "averageRating", order: "desc", page: 1 });
  const sortValue = `${filters.sort || "averageRating"}:${filters.order || "desc"}`;

  return (
    <aside className="w-full flex flex-col font-body bg-background min-h-full pb-10">

      {/* ── Header ─────────────────────────────────── */}
      <div className="flex flex-col gap-1 px-6 py-6 border-b border-outline-variant/10 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-primary tracking-wide">{t("filters", { defaultValue: "Filters" })}</h2>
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
              {t("clear_filters", { defaultValue: "CLEAR ALL" }).toUpperCase()}
            </button>
            {onClose && (
              <button 
                onClick={onClose}
                className="lg:hidden text-on-surface-variant hover:text-primary transition-colors"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
        {!isLoading && totalResults != null && (
          <p className="text-[10px] font-mono font-bold text-on-surface-variant/80 uppercase tracking-widest">
            {t("results_count", { count: totalResults })}
          </p>
        )}
      </div>

      {/* ── Sort By (First Option) ────────────────── */}
      <div className="flex flex-col gap-3 px-6 mb-6">
        <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">{t("sort_by", { defaultValue: "Sort By" })}</label>
        <div className="flex flex-col gap-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              className="flex items-center gap-3 py-2 text-[13px] text-on-surface-variant hover:text-on-surface transition-colors group"
            >
              {sortValue === opt.value ? (
                <div className="relative flex items-center justify-center w-[18px] h-[18px]">
                  <CheckCircle2 size={18} className="text-primary fill-primary/20 absolute" />
                </div>
              ) : (
                <div className="relative flex items-center justify-center w-[18px] h-[18px]">
                  <Circle size={18} className="text-on-surface-variant/30 group-hover:text-on-surface-variant/60 absolute stroke-[1.5]" />
                </div>
              )}
              <span className={sortValue === opt.value ? "text-on-surface font-medium" : ""}>
                {t(opt.labelKey, { defaultValue: opt.label })}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Category (Accordion) ─────────────────────────── */}
      <FilterAccordion title={t("category", { defaultValue: "Category" })} isOpenDefault={true}>
        <button
            onClick={() => setTag("")}
            className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
              !filters.tag
                ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
                : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
            }`}
        >
          <Compass size={18} className="opacity-80 stroke-[1.5]" />
          {t("all_categories", { defaultValue: "All Categories" })}
        </button>
        {TAGS.filter(tag => tTags.has?.(tag.value)).map((tag) => {
          const Icon = tag.icon;
          return (
            <button
              key={tag.value}
              onClick={() => setTag(tag.value)}
              className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
                filters.tag === tag.value
                  ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
                  : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <Icon size={18} className="opacity-80 stroke-[1.5]" />
              {tTags(tag.value)}
            </button>
          );
        })}
      </FilterAccordion>

      {/* ── Location (Accordion) ───────────────────────── */}
      <FilterAccordion title={t("location", { defaultValue: "Location" })} isOpenDefault={false}>
        <button
            onClick={() => setCity("")}
            className={`flex items-center gap-4 px-6 py-3.5 text-[13px] transition-all border-l-[3px] ${
              !filters.city
                ? "border-primary text-primary bg-primary/5 font-bold shadow-[inset_0_0_20px_rgba(212,175,55,0.05)]"
                : "border-transparent text-on-surface-variant/80 font-medium hover:text-on-surface hover:bg-surface-container-low"
            }`}
        >
          <MapPin size={18} className="opacity-80 stroke-[1.5]" />
          {t("all_cities")}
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
            {t(c)}
          </button>
        ))}
      </FilterAccordion>

    </aside>
  );
}

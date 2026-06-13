import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { X, Filter, SlidersHorizontal } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

// Same predefined tags used in Explore page for consistency
const PREDEFINED_TAGS = [
  "ancient", "pharaonic", "islamic", "coptic", "modern",
  "museum", "temple", "tomb", "pyramid", "nature",
  "coastal", "desert", "adventure", "relaxation", "family",
  "luxury", "budget", "history", "culture", "religious"
];

export default function DiscoverFilters({ filters, onFilterChange, onClearFilters, totalResults = 0, onClose }) {
  const t = useTranslations("Itineraries.Discover");
  const tTags = useTranslations("Explore.Tags");



  const handleTagToggle = (tag) => {
    onFilterChange({ tag: filters.tag === tag ? "" : tag, page: 1 });
  };

  const tagOptions = PREDEFINED_TAGS.map(tag => ({
    value: tag,
    label: tag // Ideally, we'd localize the tags here if a namespace existed
  }));

  const activeTags = filters.tag ? [filters.tag] : [];

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest">
      {/* Header (Mobile Only) */}
      <div className="flex lg:hidden items-center justify-between p-6 border-b border-outline-variant/10">
        <Typography.HeaderMono className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
          <Filter size={16} className="text-primary" />
          {t("filters", { defaultValue: "Filters" })}
        </Typography.HeaderMono>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-surface-container-highest transition-colors"
        >
          <X size={20} className="text-on-surface-variant" />
        </button>
      </div>

      {/* Main Filter Content */}
      <div className="flex-1 p-6 lg:p-10 space-y-8">

        {/* Results Counter */}
        <div className="hidden lg:flex items-center justify-between pb-4 border-b border-outline-variant/10">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-primary" />
            <Typography.Body className="font-mono text-xs uppercase tracking-widest font-bold">
              {totalResults} {totalResults === 1 ? t("result", { defaultValue: "Result" }) : t("results", { defaultValue: "Results" })}
            </Typography.Body>
          </div>
          {(filters.tag || filters.search || filters.isFeatured !== undefined) && onClearFilters && (
            <button
              onClick={onClearFilters}
              className="text-[10px] font-mono uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
            >
              {t("clear_filters", { defaultValue: "Clear" })}
            </button>
          )}
        </div>



        {/* Tags Section */}
        <div className="space-y-4">
          <Typography.HeaderMono className="text-[10px] uppercase tracking-widest text-on-surface-variant">
            {t("filter_tags", { defaultValue: "Themes & Categories" })}
          </Typography.HeaderMono>
          <div className="flex flex-wrap gap-2">
            {PREDEFINED_TAGS.filter(tag => tTags.has?.(tag.toLowerCase())).map((tag) => {
              const isActive = filters.tag === tag;
              return (
                <Button
                  key={tag}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTagToggle(tag)}
                  className={`rounded-full font-mono text-[10px] uppercase tracking-wider font-bold transition-all border ${isActive
                      ? "border-primary shadow-sm"
                      : "bg-surface-container border-outline-variant/30 hover:border-primary/50"
                    }`}
                >
                  {tTags(tag.toLowerCase())}
                </Button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Footer (Mobile Only) */}
      <div className="lg:hidden p-6 border-t border-outline-variant/10 bg-surface-container-lowest sticky bottom-0">
        <Button
          onClick={onClose}
          className="w-full uppercase tracking-wider text-xs"
        >
          {t("show_results", { defaultValue: "Show Results" })} ({totalResults})
        </Button>
      </div>
    </div>
  );
}

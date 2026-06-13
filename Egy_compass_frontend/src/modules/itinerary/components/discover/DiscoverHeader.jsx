import React from "react";
import { Compass, Search, X, SlidersHorizontal } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

export default function DiscoverHeader({ t, filters, onFilterChange, onOpenMobileFilters }) {
  return (
    <div className="pt-8 pb-8 px-6 lg:px-10 xl:px-12 border-b border-outline-variant/10 bg-surface-container-low">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="w-full max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Compass size={16} className="text-primary" />
            <Typography.HeaderMono className="text-xs tracking-[0.3em] uppercase font-bold text-primary">
              {t("badge", { defaultValue: "Discover" })}
            </Typography.HeaderMono>
          </div>
          
          <Typography.Headline level={1} className="text-3xl md:text-4xl font-black text-on-surface leading-tight">
            {t("title", { defaultValue: "Featured Itineraries" })}
          </Typography.Headline>
          
          <Typography.Body className="text-base text-on-surface-variant mt-2 mb-6 max-w-xl">
            {t("subtitle", { defaultValue: "Curated multi-stop journeys through Egyptian heritage" })}
          </Typography.Body>

          {/* Search Bar */}
          <div className="relative w-full max-w-md">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 pointer-events-none" />
            <input
              type="text"
              value={filters.search || ""}
              onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
              placeholder={t("search_placeholder", { defaultValue: "Search itineraries..." })}
              className="w-full h-12 pl-11 pr-10 rounded-xl bg-surface-container border border-outline-variant/20 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/40 transition-all shadow-sm"
            />
            {filters.search && (
              <button
                onClick={() => onFilterChange({ search: "", page: 1 })}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filters Toggle & Featured Toggle */}
        <div className="flex flex-col items-end gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenMobileFilters}
            className="lg:hidden flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest font-bold rounded-xl"
          >
            <SlidersHorizontal size={16} />
            {t("filters", { defaultValue: "Filters" })}
          </Button>

          <div className="flex items-center bg-surface-container border border-outline-variant/30 rounded-xl p-1 gap-1">
            <Button
              variant={filters.isFeatured === undefined ? "default" : "ghost"}
              size="sm"
              onClick={() => onFilterChange({ isFeatured: undefined, page: 1 })}
              className={`font-mono text-[10px] uppercase tracking-widest font-bold rounded-lg ${
                filters.isFeatured === undefined ? "shadow-sm" : ""
              }`}
            >
              {t("all", { defaultValue: "All" })}
            </Button>
            <Button
              variant={filters.isFeatured === true ? "default" : "ghost"}
              size="sm"
              onClick={() => onFilterChange({ isFeatured: true, page: 1 })}
              className={`font-mono text-[10px] uppercase tracking-widest font-bold rounded-lg ${
                filters.isFeatured === true ? "shadow-sm" : ""
              }`}
            >
              {t("featured_only", { defaultValue: "Featured" })}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

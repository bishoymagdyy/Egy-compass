"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { usePublicGuides } from "../../hooks/useGuide";
import GuideSidebar from "./GuideSidebar";
import GuideGrid from "./GuideGrid";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Users, Search, X, SlidersHorizontal } from "lucide-react";

const DEFAULT_FILTERS = { search: "", city: "", language: "", maxRate: "" };

export default function GuideDirectoryClient() {
  const t = useTranslations("Guides.Directory");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Debounce the filters to avoid spamming the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setPage(1); // Reset page on actual filter application
    }, 400);
    return () => clearTimeout(timer);
  }, [filters]);

  const { data, isLoading } = usePublicGuides({ page, limit: 12, ...debouncedFilters });
  const guides = data?.results || [];
  const pagination = data?.pagination || {};

  const handleFilterChange = useCallback((updates) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-[calc(100vh-88px)]">
      {/* ── Left: Sidebar ────────────────────────────────── */}
      <div className="w-full lg:w-[280px] shrink-0 border-r border-outline-variant/10 bg-background hidden lg:block">
        <div className="lg:sticky lg:top-[88px] h-[calc(100vh-88px)] overflow-y-auto custom-scrollbar">
          <GuideSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            totalResults={pagination?.totalResults || guides.length}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* ── Right: Content Area ─────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-lowest">
        
        {/* ── Content Header ──────────────────────────── */}
        <div className="pt-8 pb-8 px-6 lg:px-10 xl:px-12 border-b border-outline-variant/10 bg-surface-container-low">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="w-full max-w-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} className="text-primary" />
                <Typography.HeaderMono className="text-xs tracking-[0.3em] uppercase font-bold text-primary">
                  {t("badge", { defaultValue: "Tour Guides" })}
                </Typography.HeaderMono>
              </div>
              <Typography.Headline level={1} className="text-3xl md:text-4xl font-black text-on-surface leading-tight">
                {t("title", { defaultValue: "All Expert Guides" })}
              </Typography.Headline>
              <Typography.Body className="text-base text-on-surface-variant mt-2 mb-6 max-w-xl">
                {t("subtitle", { defaultValue: "Verified experts ready to bring Egypt's stories to life." })}
              </Typography.Body>

              {/* Search Bar */}
              <div className="relative w-full max-w-md">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 pointer-events-none" />
                <input
                  type="text"
                  value={filters.search || ""}
                  onChange={(e) => handleFilterChange({ search: e.target.value })}
                  placeholder="Search by name or bio..."
                  className="w-full h-12 pl-11 pr-10 rounded-xl bg-surface-container border border-outline-variant/20 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/40 transition-all shadow-sm"
                />
                {filters.search && (
                  <button
                    onClick={() => handleFilterChange({ search: "" })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Filters Toggle */}
            <div className="lg:hidden">
              <button
                onClick={() => setIsMobileFiltersOpen(true)}
                className="flex items-center gap-2 px-4 py-3 bg-surface-container border border-outline-variant/30 rounded-xl font-mono text-[10px] uppercase tracking-widest font-bold text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>
            </div>
          </div>
        </div>

        {/* ── Main Grid ────────────────────────────────── */}
        <div className="flex-1 p-6 lg:p-10 xl:p-12">
          <GuideGrid
            guides={guides}
            pagination={pagination}
            isLoading={isLoading}
            currentPage={page}
            onPageChange={setPage}
            onClearFilters={clearFilters}
          />
        </div>
      </div>

      {/* ── Mobile Filters Drawer ────────────────────── */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-[999] flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsMobileFiltersOpen(false)} />
          <div className="relative flex-1 flex flex-col w-full max-w-[280px] bg-background shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <GuideSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                totalResults={pagination?.totalResults || guides.length}
                isLoading={isLoading}
                onClose={() => setIsMobileFiltersOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


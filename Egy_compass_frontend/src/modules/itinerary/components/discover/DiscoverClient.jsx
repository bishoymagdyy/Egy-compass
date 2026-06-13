"use client";

import React, { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import DiscoverHeader from "./DiscoverHeader";
import DiscoverFilters from "./DiscoverFilters";
import DiscoverGrid from "./DiscoverGrid";
import { useDiscoverItineraries } from "../../hooks/useItineraries";

const DEFAULT_FILTERS = {
  page: 1,
  limit: 12,
  tag: "",
  search: "",
  sort: "createdAt",
  order: "desc",
  isFeatured: undefined, // undefined = all
};

export default function DiscoverClient() {
  const t = useTranslations("Itineraries.Discover");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const gridRef = useRef(null);

  const { data, isLoading } = useDiscoverItineraries(filters);

  const handleFilterChange = useCallback((updates) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    if (gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <HomeNavbar />

      <main className="flex-1 flex flex-col lg:flex-row pt-[88px] w-full">
        {/* Left Sidebar Filters (Desktop) */}
        <div className="w-full lg:w-[280px] shrink-0 border-r border-outline-variant/10 bg-background hidden lg:block">
          <div className="lg:sticky lg:top-[88px] h-[calc(100vh-88px)] overflow-y-auto custom-scrollbar">
            <DiscoverFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={clearFilters}
              totalResults={data?.pagination?.total || 0}
            />
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-surface-container-lowest">
          <DiscoverHeader
            t={t}
            filters={filters}
            onFilterChange={handleFilterChange}
            onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
          />

          <div className="flex-1 p-6 lg:p-10 xl:p-12" ref={gridRef}>
            <DiscoverGrid
              data={data}
              isLoading={isLoading}
              currentPage={filters.page}
              onPageChange={(p) => handleFilterChange({ page: p })}
              onClearFilters={clearFilters}
            />
          </div>
        </div>
      </main>

      {/* Mobile Filters Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-[999] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          <div className="relative flex-1 flex flex-col w-full max-w-[280px] bg-background shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <DiscoverFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
                totalResults={data?.pagination?.total || 0}
                onClose={() => setIsMobileFiltersOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

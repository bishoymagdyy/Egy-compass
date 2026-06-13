"use client";

import React, { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { Compass, Search, X, SlidersHorizontal, LayoutGrid, Map as MapIcon } from "lucide-react";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import LandmarkSidebar from "@/src/modules/explore/components/LandmarkFilters";
import LandmarkGrid from "@/src/modules/explore/components/LandmarkGrid";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useExploreLandmarks, useNearbyLandmarks } from "@/src/modules/explore/hooks/useLandmarks";
import { useAuthStore } from "@/src/stores/authStore";
import { useMyProfile } from "@/src/modules/tourist/hooks/useTourist";
import dynamic from "next/dynamic";

const DEFAULT_FILTERS = {
  page: 1,
  limit: 12,
  tag: "",
  city: "",
  search: "",
  sort: "averageRating",
  order: "desc",
};

// Dynamic import for Leaflet map (SSR disabled)
const ExploreMap = dynamic(() => import("@/src/modules/explore/components/ExploreMap"), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[600px] md:h-[700px] rounded-3xl" />,
});

// ── Main Screen ─────────────────────────────────────────────────────────────────
export default function ExploreScreen() {
  const t = useTranslations("Explore.Browse");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'map'
  const gridRef = useRef(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // When in map mode, fetch all results to show all markers
  const activeFilters = viewMode === "map" ? { ...filters, limit: 100, page: 1 } : filters;
  const { data, isLoading } = useExploreLandmarks(activeFilters);
  
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: profile } = useMyProfile({ enabled: isAuthenticated });
  const preferences = profile?.travelPreferences || [];

  // SMART SORTING: Bubble up landmarks that match the user's DNA
  const sortedData = React.useMemo(() => {
    if (!data?.results) return data;
    if (!preferences.length) return data;

    const sortedResults = [...data.results].sort((a, b) => {
      const aMatches = (a.tags || []).filter(tag => preferences.includes(tag.toLowerCase())).length;
      const bMatches = (b.tags || []).filter(tag => preferences.includes(tag.toLowerCase())).length;
      return bMatches - aMatches; // Descending
    });

    return { ...data, results: sortedResults };
  }, [data, preferences]);
  
  const {
    data: nearbyData,
    isLoading: isLoadingNearby,
    isNearMeActive,
    requestLocation,
    clearNearMe,
    coords: userCoords,
    radius,
    setRadius
  } = useNearbyLandmarks(50);

  const handleFilterChange = useCallback((updates) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    // Scroll to grid top on filter change
    if (gridRef.current && viewMode === "grid") {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [viewMode]);

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <HomeNavbar />

      {/* ── Main Layout (Below Navbar) ───────────────────── */}
      <main className="flex-1 flex flex-col lg:flex-row pt-[88px] w-full">

        {/* ── Left: Sidebar (Flush, Full Height) ────────────────── */}
        <div className="w-full lg:w-[280px] shrink-0 border-r border-outline-variant/10 bg-background hidden lg:block">
          <div className="lg:sticky lg:top-[88px] h-[calc(100vh-88px)] overflow-y-auto custom-scrollbar">
            <LandmarkSidebar
              filters={filters}
              onFilterChange={handleFilterChange}
              totalResults={data?.results?.length || 0}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* ── Right: Content Area ────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 bg-surface-container-lowest">

          {/* ── Page Header (Inside Right Content) ────────── */}
          <div className="pt-8 pb-8 px-6 lg:px-10 xl:px-12 border-b border-outline-variant/10 bg-surface-container-low">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="w-full max-w-2xl">
                <div className="flex items-center gap-2 mb-2">
                  <Compass size={16} className="text-primary" />
                  <Typography.HeaderMono className=" text-xs tracking-[0.3em] uppercase font-bold text-primary">{t("badge")}</Typography.HeaderMono>
                </div>
                <Typography.Headline level={1} className=" text-3xl md:text-4xl font-black text-on-surface leading-tight">
                  {t("title")}
                </Typography.Headline>
                <Typography.Body className=" text-base text-on-surface-variant mt-2 mb-2 max-w-xl">
                  {t("subtitle")}
                </Typography.Body>

                {/* Search Bar */}
                <div className="relative w-full max-w-md">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 pointer-events-none" />
                  <input
                    type="text"
                    value={filters.search || ""}
                    onChange={(e) => handleFilterChange({ search: e.target.value, page: 1 })}
                    placeholder={t("search_placeholder")}
                    className="w-full h-12 pl-11 pr-10 rounded-xl bg-surface-container border border-outline-variant/20 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/40 transition-all shadow-sm"
                  />
                  {filters.search && (
                    <button
                      onClick={() => handleFilterChange({ search: "", page: 1 })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* View Toggle & Count */}
              <div className="flex flex-col items-end gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMobileFiltersOpen(true)}
                    className="lg:hidden flex items-center gap-2 px-4 py-3 bg-surface-container border border-outline-variant/30 rounded-xl font-mono text-[10px] uppercase tracking-widest font-bold text-on-surface hover:bg-surface-container-high transition-colors"
                  >
                    <SlidersHorizontal size={16} />
                    {t("filters")}
                  </button>

                  <div className="flex items-center bg-surface-container border border-outline-variant/30 rounded-xl p-1">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-[10px] uppercase tracking-widest font-bold transition-all ${viewMode === "grid"
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest"
                        }`}
                    >
                      <LayoutGrid size={14} />
                      {t("grid")}
                    </button>
                    <button
                      onClick={() => setViewMode("map")}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-[10px] uppercase tracking-widest font-bold transition-all ${viewMode === "map"
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest"
                        }`}
                    >
                      <MapIcon size={14} />
                      {t("map")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Grid/Map Container ─────────────────────────── */}
          <div className="flex-1 p-6 lg:p-10 xl:p-12" ref={gridRef}>
            {viewMode === "grid" ? (
              <LandmarkGrid
                data={sortedData}
                isLoading={isLoading}
                currentPage={filters.page}
                onPageChange={(p) => handleFilterChange({ page: p })}
                onClearFilters={clearFilters}
                userPreferences={preferences}
              />
            ) : (
              <ExploreMap
                landmarks={sortedData?.results || []}
                nearbyData={nearbyData || []}
                isLoadingNearby={isLoadingNearby}
                isNearMeActive={isNearMeActive}
                requestLocation={requestLocation}
                clearNearMe={clearNearMe}
                userCoords={userCoords}
                radius={radius}
                setRadius={setRadius}
              />
            )}
          </div>

        </div>
      </main>

      {/* ── Mobile Filters Drawer ───────────────────────── */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-[999] flex lg:hidden">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          {/* Drawer Panel */}
          <div className="relative flex-1 flex flex-col w-full max-w-[280px] bg-background shadow-2xl animate-in slide-in-from-left rtl:slide-in-from-right duration-500 ease-out">
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <LandmarkSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                totalResults={data?.results?.length || 0}
                isLoading={isLoading}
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

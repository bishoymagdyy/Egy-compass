"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { ArrowLeft, Search, RefreshCw } from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Input } from "@/src/components/shared/ui/Input";
import { Select } from "@/src/components/shared/ui/Select";
import { useLandmarks } from "@/src/modules/landmarks/hooks/useLandmarks";
import { useUIStore } from "@/src/stores/uiStore";
import { cn } from "@/src/utils/cn";

// Sub-components
import { LandmarkMap } from "@/src/modules/landmarks/components/map/LandmarkMap";
import { LandmarkExplorerSidebar } from "@/src/modules/landmarks/components/map/LandmarkExplorerSidebar";

/**
 * Landmarks Map Explorer Page
 * Orchestrates the map and selection logic.
 */
export default function LandmarksMapPage() {
  const t = useTranslations("Landmarks");
  const tc = useTranslations("Cities");
  const { resolvedTheme } = useTheme();
  const { isDesktopSidebarCollapsed, setDesktopSidebarCollapsed } = useUIStore();
  
  const [mounted, setMounted] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);

  const EGYPT_CITIES = [
    "Cairo", "Giza", "Alexandria", "Luxor", "Aswan", "Fayoum", "Siwa",
    "Dakahlia", "Red_Sea", "Beheira", "Gharbia", "Ismailia", "Monufia", "Minya",
    "Qalyubia", "New_Valley", "Suez", "Assiut", "Beni_Suef", "Port_Said", "Damietta",
    "Sharkia", "South_Sinai", "Kafr_El_Sheikh", "Matrouh", "Qena", "North_Sinai", "Sohag"
  ];
  
  const [filters, setFilters] = useState({
    city: "",
    tag: "",
    search: "",
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch } = useLandmarks(filters);
  const landmarks = data?.results || [];

  useEffect(() => {
    setMounted(true);
  }, []);

  // Force icon-only sidebar while on map screen for more space.
  useEffect(() => {
    const previous = isDesktopSidebarCollapsed;
    setDesktopSidebarCollapsed(true);
    return () => setDesktopSidebarCollapsed(previous);
  }, [isDesktopSidebarCollapsed, setDesktopSidebarCollapsed]);

  // Transform coordinates for Leaflet
  const plottedLandmarks = useMemo(() => {
    return landmarks
      .map((landmark) => {
        const lat = parseCoordinate(landmark?.location?.lat);
        const lng = parseCoordinate(landmark?.location?.lng);
        return {
          ...landmark,
          _lat: lat,
          _lng: lng,
        };
      })
      .filter(
        (landmark) =>
          Number.isFinite(landmark._lat) &&
          Number.isFinite(landmark._lng) &&
          Math.abs(landmark._lat) <= 90 &&
          Math.abs(landmark._lng) <= 180
      );
  }, [landmarks]);

  const center = [26.8206, 30.8025];
  const zoom = 6;
  const isDark = resolvedTheme !== "light";
  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return (
    <main className="grow flex flex-col gap-4 animate-in fade-in duration-500">
      {/* Search and Filters Header */}
      <Card className="relative z-20 !overflow-visible p-3 md:p-4 border-outline-variant/10 bg-surface-container-low">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2">
            <Link href="/landmarks">
              <Button variant="outline" size="icon" className="h-10 w-10">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">
              {t("map_view")}
            </Typography.HeaderMono>
          </div>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/40" />
            <Input
              placeholder={t("search_placeholder")}
              className="pl-10 h-10"
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            />
          </div>
          <Select
            value={filters.city}
            onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
            className="h-10 w-full lg:w-48 text-xs font-mono uppercase"
          >
            <option value="">{t("filter_city")}</option>
            {EGYPT_CITIES.map((city) => (
              <option key={city} value={city}>
                {tc(city)}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* Main Content Area */}
      <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 xl:h-[calc(100vh-250px)] min-h-[520px]">
        {/* Map Explorer Card */}
        <Card className="h-[400px] md:h-[500px] xl:h-full xl:col-span-9 overflow-hidden border-outline-variant/10 bg-surface-container-low">
          {mounted ? (
            <LandmarkMap
              landmarks={plottedLandmarks}
              selectedId={selectedId}
              onSelect={setSelectedId}
              mapRef={mapRef}
              center={center}
              zoom={zoom}
              tileUrl={tileUrl}
              isDark={isDark}
            />
          ) : (
            <div className="w-full h-full bg-surface-container animate-pulse flex items-center justify-center">
              <Typography.HeaderMono className="text-xs uppercase tracking-[0.3em] opacity-40">
                {t("map.initializing")}
              </Typography.HeaderMono>
            </div>
          )}
        </Card>

        {/* Info Sidebar Card */}
        <Card className="h-[400px] md:h-[500px] xl:h-full xl:col-span-3 flex flex-col border-outline-variant/10 bg-surface-container-low overflow-hidden">
          <LandmarkExplorerSidebar
            landmarks={plottedLandmarks}
            selectedId={selectedId}
            onSelect={setSelectedId}
            isError={isError}
            error={error}
          />
        </Card>
      </div>

      {/* Leaflet Custom Overrides */}
      <style jsx global>{`
        .leaflet-container {
          background: ${isDark ? "#0d0d0d" : "#e5e7eb"} !important;
        }
        .premium-popup .leaflet-popup-content-wrapper {
          background: ${isDark ? "rgba(19, 19, 19, 0.94)" : "rgba(255, 255, 255, 0.98)"} !important;
          border: 1px solid ${isDark ? "rgba(230, 196, 121, 0.2)" : "rgba(0, 0, 0, 0.08)"} !important;
          border-radius: 16px !important;
          color: ${isDark ? "#fff" : "#111"} !important;
          padding: 0 !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18) !important;
        }
        .premium-popup .leaflet-popup-content {
          margin: 12px !important;
        }
        .premium-popup .leaflet-popup-tip {
          background: ${isDark ? "rgba(19, 19, 19, 0.94)" : "rgba(255, 255, 255, 0.98)"} !important;
        }
      `}</style>
    </main>
  );
}

/**
 * Coordinate Parsing Utility
 */
function parseCoordinate(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return NaN;

  const trimmed = value.trim().toUpperCase();
  if (!trimmed) return NaN;

  const parsed = Number.parseFloat(trimmed.replace(",", "."));
  if (!Number.isFinite(parsed)) return NaN;

  if (trimmed.endsWith("S") || trimmed.endsWith("W")) return -Math.abs(parsed);
  return parsed;
}

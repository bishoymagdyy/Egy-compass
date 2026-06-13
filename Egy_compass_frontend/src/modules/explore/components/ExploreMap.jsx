"use client";

import React, { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "next-themes";
import { Link } from "@/src/i18n/navigation";
import { Navigation, Loader2, Star, ChevronRight, X, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import LandmarkCard from "@/src/components/shared/cards/LandmarkCard";
import { Typography } from "@/src/components/shared/ui/Typography";


// Same pulsing marker as RealMapCore
const createIcon = (color, isSelected = false) => new L.DivIcon({
  className: "",
  html: `
    <div style="position:relative;width:${isSelected ? 24 : 18}px;height:${isSelected ? 24 : 18}px;">
      <!-- Pulse ring -->
      <div style="
        position:absolute;inset:0;
        border-radius:50%;
        background:${color};
        opacity:0.25;
        animation:mapPulse 2s ease-out infinite;
        transform:scale(1.8);
      "></div>
      <!-- Core dot -->
      <div style="
        position:absolute;inset:0;
        background:${color};
        border-radius:50%;
        border:2.5px solid rgba(255,255,255,0.9);
        box-shadow: 0 0 0 1px ${color}, 0 2px 12px ${color}99;
        cursor:pointer;
        transition:transform 0.2s;
      "></div>
    </div>
    <style>
      @keyframes mapPulse {
        0% { transform:scale(1); opacity:0.4; }
        100% { transform:scale(2.5); opacity:0; }
      }
    </style>
  `,
  iconSize: [isSelected ? 24 : 18, isSelected ? 24 : 18],
  iconAnchor: [isSelected ? 12 : 9, isSelected ? 12 : 9],
});

// User location icon (blue)
const createUserIcon = () => createIcon("#3b82f6", true);
// Landmark icon (gold)
const createLandmarkIcon = () => createIcon("#d4af37", false);

// Convert km radius → appropriate Leaflet zoom level
const radiusToZoom = (km) => {
  if (km <= 5) return 13;
  if (km <= 10) return 12;
  if (km <= 25) return 11;
  if (km <= 50) return 10;
  if (km <= 100) return 9;
  if (km <= 250) return 8;
  return 7;
};

// MapPopupCard component modeled after HeroSectionRealMap
function MapPopupCard({ landmark }) {
  const t = useTranslations("Explore.Map");
  
  const KNOWN_ERAS = ["ancient", "islamic", "history"];
  const rawTag = landmark.tags?.[0];
  const era = KNOWN_ERAS.includes(rawTag) ? rawTag : "ancient";
  
  const ERAS = {
    ancient: { color: "var(--primary)", label: "Ancient", textColor: "var(--on-primary)" },
    islamic: { color: "var(--secondary)", label: "Islamic", textColor: "var(--on-secondary)" },
    history:  { color: "var(--tertiary)", label: "Historical", textColor: "var(--background)" },
  };
  
  const eraColor = ERAS[era]?.color || "var(--primary)";
  const eraLabel = ERAS[era]?.label || "Ancient";
  const eraTextColor = ERAS[era]?.textColor || "var(--on-primary)";

  const imageSrc = landmark.heroImageUrl || landmark.images?.[0]?.url || landmark.images?.[0] || "/egypt_hero_museum.png";
  
  return (
    <div className="w-[240px] flex flex-col glass-panel rounded-2xl border border-outline-variant shadow-2xl overflow-hidden bg-surface-container/90 backdrop-blur-xl pointer-events-auto">
      {/* Landmark image */}
      <div className="relative h-32 overflow-hidden">
        <img
          src={imageSrc}
          className="absolute inset-0 w-full h-full object-cover"
          alt={landmark.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        {/* Era badge */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5 z-10 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-md border border-white/10">
          <div
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: eraColor }}
          />
          <Typography.HeaderMono className="text-[8px] tracking-widest uppercase text-white/90 font-bold">
            {eraLabel}
          </Typography.HeaderMono>
        </div>

        {/* Name on image */}
        <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
          <Typography.Headline level={3} className="font-headline text-lg font-bold text-white leading-tight drop-shadow-lg">
            {landmark.name}
          </Typography.Headline>
        </div>
      </div>

      {/* Body */}
      <div className="p-3 flex flex-col gap-3">
        <Typography.Body className="font-body text-on-surface-variant leading-relaxed text-xs line-clamp-2">
          {landmark.description || landmark.shortDescription || "Discover more about this historical landmark."}
        </Typography.Body>

        <Link
          href={`/explore/${landmark.slug || landmark._id}`}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl font-label text-[10px] tracking-widest uppercase font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md"
          style={{ backgroundColor: eraColor, color: eraTextColor }}
        >
          {t("explore_btn", { defaultValue: "Explore" })}
          <div className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center">
            <ArrowRight size={11} />
          </div>
        </Link>
      </div>
    </div>
  );
}

// Controller to fly to bounds of landmarks or user location
function MapController({ nodes, userCoords, radius }) {
  const map = useMap();

  useEffect(() => {
    // Fix for map tile glitches
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    setTimeout(() => map.invalidateSize(), 250);

    return () => {
      observer.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (userCoords) {
      // Dynamic zoom based on selected radius
      map.flyTo([userCoords.lat, userCoords.lng], radiusToZoom(radius), { duration: 1.5 });
    } else if (nodes && nodes.length > 0) {
      // Fly to bounds of all markers
      const validNodes = nodes.filter(n => typeof n.lat === 'number' && typeof n.lng === 'number');
      if (validNodes.length === 0) return;

      const bounds = L.latLngBounds(validNodes.map(n => [n.lat, n.lng]));
      setTimeout(() => {
        map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5 });
      }, 100);
    }
  }, [nodes, userCoords, radius, map]);

  return null;
}

export default function ExploreMap({
  landmarks = [],
  nearbyData,
  isLoadingNearby,
  isNearMeActive,
  requestLocation,
  clearNearMe,
  userCoords,
  radius,
  setRadius
}) {
  const [mapKey, setMapKey] = useState(null);
  const { resolvedTheme } = useTheme();
  const t = useTranslations("Explore.Map");
  const locale = useLocale();
  const isRTL = locale === "ar";

  useEffect(() => { 
    setMapKey(Date.now()); 
    return () => setMapKey(null);
  }, []);
  
  if (!mapKey) return null;

  const isDark = resolvedTheme === "dark";
  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  // Use nearby data if active, else fallback to the currently filtered landmarks
  const displayLandmarks = isNearMeActive ? nearbyData || [] : landmarks;

  // Format nodes for MapController
  const nodes = displayLandmarks.map(lm => ({
    lat: lm.location?.lat,
    lng: lm.location?.lng,
  }));

  return (
    <div className="relative w-full h-[600px] md:h-[700px] rounded-3xl overflow-hidden border border-outline-variant/30 shadow-sm z-0">

      {/* Floating Near Me Control */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2 items-end pointer-events-auto">
        {!isNearMeActive ? (
          <Button
            variant="surface"
            onClick={requestLocation}
            disabled={isLoadingNearby}
            className="rounded-full shadow-2xl border border-outline-variant/50 hover:border-primary flex items-center gap-2 h-12 px-6 transition-all hover:scale-105"
          >
            {isLoadingNearby ? (
              <Loader2 size={18} className="animate-spin text-primary" />
            ) : (
              <Navigation size={18} className="text-primary" />
            )}
            <Typography.HeaderMono className=" text-xs uppercase tracking-widest font-bold">{t("find_near_me")}</Typography.HeaderMono>
          </Button>
        ) : (
          <div className="flex flex-col gap-4 bg-background/80 backdrop-blur-3xl p-4 rounded-3xl border border-outline-variant/40 shadow-2xl w-[260px] ring-1 ring-white/5 relative overflow-hidden">
            {/* Subtle glow effect behind */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/20 blur-2xl rounded-full pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center border border-primary/20 shadow-inner">
                  <Navigation size={10} className="text-primary animate-pulse" />
                </div>
                <Typography.HeaderMono className=" text-[9px] uppercase tracking-[0.2em] text-on-surface-variant font-bold">
                  {t("radius")}
                </Typography.HeaderMono>
              </div>
              <button
                onClick={clearNearMe}
                className="w-6 h-6 flex items-center justify-center rounded-full bg-surface-container-highest/50 hover:bg-error/10 text-on-surface-variant hover:text-error transition-all border border-outline-variant/30 hover:border-error/30"
              >
                <X size={12} />
              </button>
            </div>

            {/* Slider */}
            <div className="flex flex-col gap-2 z-10">
              <div className="flex items-baseline justify-between">
                <span className="font-headline font-black text-3xl text-primary tracking-tight drop-shadow-sm">
                  {radius}
                  <span className="text-sm font-bold text-on-surface-variant ms-1 tracking-normal">{t("km")}</span>
                </span>
                {isLoadingNearby && <Loader2 size={14} className="animate-spin text-primary" />}
              </div>

              <div className="relative py-2 group">
                <input
                  type="range"
                  min="5"
                  max="250"
                  step="5"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(${isRTL ? "to left" : "to right"}, var(--primary, #d4af37) ${((radius - 5) / 245) * 100}%, var(--outline-variant, #404040) ${((radius - 5) / 245) * 100}%)`
                  }}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none transition-all shadow-inner border border-outline-variant/20 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md hover:[&::-webkit-slider-thumb]:scale-110 active:[&::-webkit-slider-thumb]:scale-95 [&::-webkit-slider-thumb]:transition-transform"
                />
              </div>

              <div className="flex justify-between font-mono text-[9px] uppercase tracking-widest text-on-surface-variant/50 font-bold">
                <span>5 {t("km")}</span>
                <span>250 {t("km")}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <MapContainer
        key={mapKey}
        center={[26.8206, 30.8025]}
        zoom={5}
        scrollWheelZoom={true}
        zoomControl={true}
        attributionControl={false}
        className="w-full h-full bg-background"
      >
        <TileLayer key={tileUrl} url={tileUrl} />
        <MapController nodes={nodes} userCoords={isNearMeActive ? userCoords : null} radius={radius} />

        {/* Render User Location */}
        {isNearMeActive && userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={createUserIcon()}>
            <Popup className="custom-popup">
              <div className="font-mono text-[10px] uppercase tracking-widest font-bold text-center">{t("you_are_here")}</div>
            </Popup>
          </Marker>
        )}

        {/* Render Landmarks */}
        {displayLandmarks.map((lm) => {
          if (!lm.location?.lat || !lm.location?.lng) return null;
          return (
            <Marker
              key={lm._id}
              position={[lm.location.lat, lm.location.lng]}
              icon={createLandmarkIcon()}
            >
              <Popup className="cinematic-popup">
                <MapPopupCard landmark={lm} />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

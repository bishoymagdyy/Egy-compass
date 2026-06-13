import React, { useEffect } from "react";
import { useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Pulsing marker from front-end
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

/**
 * Landmark Explorer Map Component
 * "The Cartographer's Canvas"
 */
export function LandmarkMap({ 
  landmarks, 
  selectedId, 
  onSelect, 
  mapRef, 
  center, 
  zoom, 
  tileUrl, 
  isDark 
}) {
  const router = useRouter();
  const tTags = useTranslations("Tags");
  const tCommon = useTranslations("Common");

  // Handle focusing when selectedId changes externally
  useEffect(() => {
    const selectedLandmark = landmarks.find(l => l._id === selectedId);
    if (selectedLandmark && mapRef.current) {
      focusLandmarkOnMap(mapRef.current, selectedLandmark);
    }
  }, [selectedId, landmarks, mapRef]);

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className="w-full h-full z-10"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />

        {landmarks.map((landmark) => (
          <Marker
            key={landmark._id}
            position={[landmark._lat, landmark._lng]}
            icon={createIcon("#d4af37", landmark._id === selectedId)}
            eventHandlers={{
              click: () => {
                onSelect(landmark._id);
                focusLandmarkOnMap(mapRef.current, landmark);
              },
            }}
          >
            <Popup className="premium-popup custom-popup">
              <div className="w-[240px] flex flex-col pb-3 pointer-events-auto overflow-hidden rounded-2xl border border-outline-variant/30 shadow-2xl bg-surface-container-high/95 backdrop-blur-xl">
                
                {/* Cinematic Image Header */}
                <div className="relative h-28 w-full overflow-hidden shrink-0">
                  <img
                    src={landmark.heroImageUrl || "/placeholder-landmark.jpg"}
                    alt={landmark.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
                  
                  {/* Era Tag */}
                  {landmark.tags?.[0] && (
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 z-10 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-md border border-white/10">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      <Typography.HeaderMono className="text-[8px] tracking-widest uppercase text-white/90 font-bold">
                        {tTags(landmark.tags[0], { defaultValue: landmark.tags[0] })}
                      </Typography.HeaderMono>
                    </div>
                  )}

                  {/* Title & City on Image */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 z-10 flex flex-col gap-0.5">
                    <Typography.Headline level={4} className="font-headline text-base font-bold text-white leading-tight drop-shadow-md truncate">
                      {landmark.name}
                    </Typography.Headline>
                    <Typography.Body className="text-[10px] text-white/70 font-mono uppercase tracking-widest truncate">
                      {landmark.location?.city || "Unknown city"}
                    </Typography.Body>
                  </div>
                </div>

                {/* Manage Action */}
                <div className="px-3 pt-3 flex flex-col">
                  <Button
                    variant="surface"
                    className="w-full h-9 rounded-xl font-mono text-[10px] tracking-widest uppercase border border-primary/20 hover:border-primary/50 hover:bg-primary/5 shadow-sm transition-all cursor-pointer"
                    onClick={() => router.push(`/landmarks/${landmark.slug || landmark._id}/edit`)}
                  >
                    {tCommon("manage_landmark", { defaultValue: "Manage Landmark" })}
                  </Button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

/**
 * Utility: Fly map to a specific landmark
 */
function focusLandmarkOnMap(mapInstance, landmark) {
  if (!mapInstance || !landmark) return;
  const target = [landmark._lat, landmark._lng];
  const nextZoom = Math.max(mapInstance.getZoom?.() ?? 6, 10);
  if (typeof mapInstance.flyTo === "function") {
    mapInstance.flyTo(target, nextZoom, { duration: 0.8 });
    return;
  }
  if (typeof mapInstance.setView === "function") {
    mapInstance.setView(target, nextZoom, { animate: true, duration: 0.8 });
  }
}

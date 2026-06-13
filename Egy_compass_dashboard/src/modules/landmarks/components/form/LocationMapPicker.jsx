"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function PickerEvents({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export function LocationMapPicker({ lat, lng, onPick }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  const center = hasCoords ? [lat, lng] : [26.8206, 30.8025];
  const tileUrl =
    resolvedTheme === "light"
      ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-full h-full bg-surface-container-high animate-pulse" />;
  }

  return (
    <MapContainer center={center} zoom={hasCoords ? 11 : 6} className="w-full h-full">
      <TileLayer url={tileUrl} />
      <PickerEvents onPick={onPick} />
      {hasCoords && (
        <CircleMarker
          center={[lat, lng]}
          radius={10}
          pathOptions={{ color: "#E6C479", fillColor: "#E6C479", fillOpacity: 0.5, weight: 2 }}
        />
      )}
    </MapContainer>
  );
}

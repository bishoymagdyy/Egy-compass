"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "next-themes";

// Larger pulsing marker icon with glow effect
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

// Fly-to controller: smoothly pans to selected node or fits all nodes
function MapController({ nodes, selectedNode }) {
  const map = useMap();

  // Fix for map tile glitches: force Leaflet to recalculate its container size
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);

    // Also trigger once after mount
    const timer = setTimeout(() => map.invalidateSize(), 250);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [map]);

  useEffect(() => {
    const isValidCoord = (val) => typeof val === 'number' && !isNaN(val);
    let timeoutId;

    if (selectedNode && isValidCoord(selectedNode.lat) && isValidCoord(selectedNode.lng)) {
      try {
        map.flyTo([selectedNode.lat, selectedNode.lng], 12, {
          duration: 1.2,
          easeLinearity: 0.25,
        });
      } catch (e) {}
    } else if (nodes && nodes.length > 0) {
      const validNodes = nodes.filter(n => isValidCoord(n.lat) && isValidCoord(n.lng) && (n.lat !== 0 || n.lng !== 0));
      if (validNodes.length === 0) return;
      
      if (validNodes.length === 1) {
        try {
          map.flyTo([validNodes[0].lat, validNodes[0].lng], 10, { duration: 1.5 });
        } catch (e) {}
        return;
      }
      
      const bounds = L.latLngBounds(validNodes.map(n => [n.lat, n.lng]));
      timeoutId = setTimeout(() => {
        if (map && map.flyToBounds) {
          try {
            map.flyToBounds(bounds, { padding: [80, 80], duration: 1.5, easeLinearity: 0.25 });
          } catch (e) {}
        }
      }, 100);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [nodes, selectedNode, map]);

  return null;
}

export default function RealMapCore({ activeEra, nodes, color, onNodeSelect, selectedNode }) {
  const [mapKey, setMapKey] = useState(null);
  const { resolvedTheme } = useTheme();

  // In React 18 Strict Mode, components mount, unmount, and mount again rapidly.
  // Setting a dynamic key on mount ensures Leaflet doesn't try to reuse a dirty DOM element.
  useEffect(() => {
    setMapKey(Date.now());
    return () => setMapKey(null); // Force a new key if Strict Mode remounts
  }, []);
  
  if (!mapKey) return null;

  const isDark = resolvedTheme === "dark";

  // Use labeled tiles for better orientation
  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return (
    <MapContainer
      key={mapKey}
      center={[26.8206, 30.8025]}
      zoom={5}
      scrollWheelZoom={false}
      zoomControl={true}
      attributionControl={false}
      className="w-full h-full bg-background"
    >
      <TileLayer url={tileUrl} />
      <MapController nodes={nodes} selectedNode={selectedNode} />

      {nodes && nodes.map((node) => (
        <Marker
          key={node.id}
          position={[node.lat, node.lng]}
          icon={createIcon(color, selectedNode?.id === node.id)}
          eventHandlers={{ click: () => onNodeSelect(node) }}
        />
      ))}
    </MapContainer>
  );
}

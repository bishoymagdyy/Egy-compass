"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, X, Compass, MapPin, ChevronDown, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { useTranslations } from "next-intl";

import { useLandmarks } from "../hooks/useLandmarks";
import { Typography } from "../../../components/shared/ui/Typography";
import { Link } from "@/src/i18n/navigation";

// ─── Era configuration ────────────────────────────────────────────────
const ERAS = [
  { id: "all",     color: "var(--primary)", textColor: "var(--on-primary)" },
  { id: "ancient", color: "var(--primary)", textColor: "var(--on-primary)" },
  { id: "islamic", color: "var(--secondary)", textColor: "var(--on-secondary)" },
  { id: "history",  color: "var(--tertiary)", textColor: "var(--background)" },
];

// ─── Map loading fallback ─────────────────────────────────────────────
function MapLoadingFallback() {
  const t = useTranslations("Home.InteractiveMap");
  return (
    <div className="w-full h-full flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <Typography.Body className="font-mono text-xs tracking-[0.3em] text-primary uppercase animate-pulse">
          {t("initializing_map")}
        </Typography.Body>
      </div>
    </div>
  );
}

const RealMapCore = dynamic(() => import("./RealMapCore"), {
  ssr: false,
  loading: MapLoadingFallback,
});

// ─── Main component ───────────────────────────────────────────────────
export default function HeroSectionRealMap() {
  const t = useTranslations("Home.InteractiveMap");
  const tC = useTranslations("Home.Cinematic");

  const [activeEra, setActiveEra] = useState("all");
  const [selectedNode, setSelectedNode] = useState(null);

  const detailCardRef = useRef(null);

  const { data: apiLandmarks = [], isLoading } = useLandmarks(activeEra);

  const getEraColor = useCallback((era) => {
    return ERAS.find(e => e.id === era)?.color ?? "var(--primary)";
  }, []);

  const getEraTextColor = useCallback((era) => {
    return ERAS.find(e => e.id === era)?.textColor ?? "var(--on-primary)";
  }, []);

  const getEraLabel = useCallback((era) => {
    if (era === "all") return t("era_all");
    return tC(`era_${era}`);
  }, [t, tC]);

  const color = getEraColor(activeEra === "all" ? "ancient" : activeEra);

  const KNOWN_ERAS = ["ancient", "islamic", "history"];

  // Map backend data → UI nodes
  const nodes = apiLandmarks.map(l => {
    const rawTag = l.tags?.[0];
    const resolvedEra = KNOWN_ERAS.includes(rawTag) ? rawTag : "ancient";
    const nodeEra = activeEra === "all" ? resolvedEra : activeEra;
    return {
      id: l._id,
      slug: l.slug,
      name: l.name,
      era: nodeEra,
      eraLabel: getEraLabel(nodeEra),
      eraColor: getEraColor(nodeEra),
      eraTextColor: getEraTextColor(nodeEra),
      fact: l.description || "Discover more about this historical landmark.",
      img: l.heroImageUrl || "/egypt_hero_museum.png",
      lat: l.location?.lat || 0,
      lng: l.location?.lng || 0,
    };
  });

  // ── Open detail panel ─────────────────────────────────────────────
  const openDetail = useCallback((node) => {
    setSelectedNode(node);

    setTimeout(() => {
      if (detailCardRef.current) {
        gsap.fromTo(
          detailCardRef.current,
          { opacity: 0, y: 24, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" }
        );
      }
    }, 10);
  }, []);

  // ── Close detail panel ────────────────────────────────────────────
  const closeDetail = useCallback(() => {
    if (detailCardRef.current) {
      gsap.to(detailCardRef.current, {
        opacity: 0, y: 16, scale: 0.96, duration: 0.25, ease: "power2.in",
        onComplete: () => setSelectedNode(null),
      });
    } else {
      setSelectedNode(null);
    }
  }, []);

  // ── Switch era ────────────────────────────────────────────────────
  const switchEra = useCallback((id) => {
    if (id === activeEra) return;
    setActiveEra(id);
    setSelectedNode(null);
  }, [activeEra]);

  return (
    <section className="relative w-full py-24 bg-background overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        
        {/* ════════════════════════════════════════════════
            HEADER & ERA PILLS
            ════════════════════════════════════════════════ */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-primary/50" />
            <Typography.HeaderMono className="text-xs md:text-sm tracking-[0.4em] uppercase font-bold text-primary">
              {t("interactive_archive")}
            </Typography.HeaderMono>
            <div className="w-12 h-px bg-primary/50" />
          </div>
          
          <Typography.Headline level={2} className="font-headline text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-on-background leading-none mb-3 transition-colors duration-300">
            {t("explore_egypt")}
          </Typography.Headline>
          <Typography.Body className="font-serif italic text-lg md:text-xl text-on-surface-variant mb-8 max-w-2xl transition-colors duration-300">
            {t("through_time")}
          </Typography.Body>

          <div className="flex flex-wrap justify-center gap-2 md:gap-3 p-2 rounded-2xl bg-surface-container-low border border-outline-variant backdrop-blur-md transition-colors duration-300">
            {ERAS.map(({ id, color: eColor }) => {
              const isActive = activeEra === id;
              return (
                <button
                  key={id}
                  onClick={() => switchEra(id)}
                  className={`py-2 px-4 md:px-6 rounded-xl font-mono text-xs md:text-sm tracking-widest uppercase font-bold transition-all duration-300 ${
                    isActive
                      ? "shadow-lg text-background scale-105"
                      : "bg-transparent text-on-surface-variant hover:text-on-background hover:bg-surface-container-highest"
                  }`}
                  style={isActive ? { backgroundColor: eColor } : {}}
                >
                  {getEraLabel(id)}
                </button>
              );
            })}
          </div>
        </div>

        {/* ════════════════════════════════════════════════
            MAP CONTAINER (Contained, Fixed Height)
            ════════════════════════════════════════════════ */}
        <div className="relative w-full h-[550px] md:h-[650px] rounded-[2rem] overflow-hidden shadow-2xl border border-outline-variant bg-surface-container transition-colors duration-300">
          
          <div className="absolute inset-0 z-0">
            <RealMapCore
              activeEra={activeEra}
              nodes={nodes}
              color={color}
              onNodeSelect={openDetail}
              selectedNode={selectedNode}
            />
          </div>

          {/* Loading Indicator */}
          {isLoading && (
            <div className="absolute top-4 left-4 z-20 glass-panel rounded-full px-4 py-2 flex items-center gap-2 border border-outline-variant backdrop-blur-md bg-surface-container/70">
              <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <Typography.HeaderMono className="text-[10px] tracking-widest uppercase text-on-background">
                {t("loading")}
              </Typography.HeaderMono>
            </div>
          )}

          {/* Map Compass Hint */}
          <div className="absolute top-4 right-4 z-20 glass-panel rounded-full px-4 py-2 flex items-center gap-2 border border-outline-variant backdrop-blur-md bg-surface-container/70">
            <Compass size={14} className="text-on-surface-variant" />
            <Typography.HeaderMono className="text-[10px] tracking-widest uppercase text-on-background">
              {t("click_hint")}
            </Typography.HeaderMono>
          </div>

          {/* ════════════════════════════════════════════════
              POPUP DETAIL CARD (Inside Map Container)
              ════════════════════════════════════════════════ */}
          {selectedNode && (
            <div
              ref={detailCardRef}
              className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-[380px] z-30 glass-panel rounded-2xl md:rounded-3xl border border-outline-variant shadow-2xl backdrop-blur-2xl overflow-hidden opacity-0 bg-surface-container/90"
              style={{ willChange: "transform, opacity" }}
            >
              {/* Landmark image */}
              <div className="relative h-40 md:h-48 overflow-hidden">
                <img
                  src={selectedNode.img}
                  className="absolute inset-0 w-full h-full object-cover"
                  alt={selectedNode.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                {/* Close button */}
                <button
                  onClick={closeDetail}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-colors z-10"
                >
                  <X size={14} />
                </button>

                {/* Era badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: selectedNode.eraColor }}
                  />
                  <Typography.HeaderMono className="text-[9px] tracking-widest uppercase text-white/90 font-bold">
                    {selectedNode.eraLabel}
                  </Typography.HeaderMono>
                </div>

                {/* Name on image */}
                <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                  <Typography.Headline level={3} className="font-headline text-xl md:text-2xl font-bold text-white leading-tight drop-shadow-lg">
                    {selectedNode.name}
                  </Typography.Headline>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 flex flex-col gap-4">
                <Typography.Body className="font-body text-on-surface-variant leading-relaxed text-sm line-clamp-3">
                  {selectedNode.fact}
                </Typography.Body>

                <Link
                  href={`/explore/${selectedNode.slug || selectedNode.id}`}
                  className="w-full flex items-center justify-between px-5 py-3 md:py-4 rounded-xl md:rounded-2xl font-label text-xs tracking-widest uppercase font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                  style={{ backgroundColor: selectedNode.eraColor, color: selectedNode.eraTextColor }}
                >
                  {t("explore_btn")}
                  <div className="w-6 h-6 rounded-full bg-black/20 flex items-center justify-center">
                    <ArrowRight size={13} className="rtl:rotate-180" />
                  </div>
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Star, ChevronLeft, ChevronRight, X, Images, ZoomIn } from "lucide-react";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { Typography } from "@/src/components/shared/ui/Typography";


/**
 * LandmarkHero — Adaptive hero gallery that handles 1, 2, 3+ images gracefully.
 * Shows a name overlay, supports a full lightbox.
 */
export default function LandmarkHero({ landmark, isLoading }) {
  const t = useTranslations("Explore.Hero");
  const tLoc = useTranslations("Locations");

  const [lightboxIdx, setLightboxIdx] = useState(null);

  if (isLoading || !landmark) {
    return (
      <div className="w-full h-[55vh] md:h-[68vh] bg-surface-container overflow-hidden">
        {isLoading && <Skeleton className="w-full h-full" />}
      </div>
    );
  }

  const images = [
    landmark.heroImageUrl,
    ...(landmark.galleryUrls || []),
  ].filter(Boolean);

  const openLightbox = (idx) => setLightboxIdx(idx);
  const closeLightbox = () => setLightboxIdx(null);
  const prevImage = () => setLightboxIdx((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setLightboxIdx((i) => (i + 1) % images.length);

  const rating = landmark?.averageRating ? Number(landmark.averageRating).toFixed(1) : null;

  return (
    <>
      {/* ── Hero Gallery ──────────────────────────────────────────── */}
      <div className="relative w-full bg-surface-container overflow-hidden" style={{ height: "68vh" }}>

        {/* ── Layout based on image count ── */}
        {images.length === 0 && (
          <div className="w-full h-full bg-surface-container-highest flex items-center justify-center">
            <Images size={48} className="text-on-surface-variant/20" />
          </div>
        )}

        {images.length === 1 && (
          <div className="w-full h-full cursor-zoom-in" onClick={() => openLightbox(0)}>
            <img src={images[0]} alt={landmark.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
          </div>
        )}

        {images.length === 2 && (
          <div className="grid grid-cols-2 h-full gap-1">
            {images.map((url, i) => (
              <div key={i} className="relative overflow-hidden cursor-zoom-in group" onClick={() => openLightbox(i)}>
                <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>
            ))}
          </div>
        )}

        {images.length === 3 && (
          <div className="grid grid-cols-3 h-full gap-1">
            <div className="relative col-span-2 overflow-hidden cursor-zoom-in group" onClick={() => openLightbox(0)}>
              <img src={images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
            </div>
            <div className="flex flex-col gap-1">
              {images.slice(1, 3).map((url, i) => (
                <div key={i} className="relative flex-1 overflow-hidden cursor-zoom-in group" onClick={() => openLightbox(i + 1)}>
                  <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-transparent transition-colors duration-300" />
                </div>
              ))}
            </div>
          </div>
        )}

        {images.length >= 4 && (
          <div className="grid grid-cols-4 grid-rows-2 h-full gap-1">
            {/* Main hero — spans 2 cols, 2 rows */}
            <div className="relative col-span-2 row-span-2 overflow-hidden cursor-zoom-in group" onClick={() => openLightbox(0)}>
              <img src={images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
            </div>
            {/* Side grid */}
            {images.slice(1, images.length === 4 ? 4 : 5).map((url, i) => (
              <div
                key={i}
                className={`relative overflow-hidden cursor-zoom-in group ${images.length === 4 && i === 0 ? "col-span-2" : ""}`}
                onClick={() => openLightbox(i + 1)}
              >
                <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                {i === 3 && images.length > 5 && (
                  <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center gap-1">
                    <ZoomIn size={22} className="text-white/80" />
                    <Typography.HeaderMono className=" text-sm font-bold text-white">+{images.length - 5} {t("more")}</Typography.HeaderMono>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Overlaid name & location (bottom-left) ── */}
        {images.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 pointer-events-none">
            <div className="max-w-7xl mx-auto">
              {landmark.location?.city && (
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/70 mb-2">
                  {[landmark.location.city ? tLoc(landmark.location.city) : null, landmark.location.country ? tLoc(landmark.location.country) : null].filter(Boolean).join(" · ")}
                </p>
              )}
              <Typography.Headline level={1} className=" text-3xl md:text-5xl font-black text-white leading-tight drop-shadow-lg">
                {landmark?.name}
              </Typography.Headline>
              {rating && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                    <Star size={14} className="fill-primary text-primary" />
                    <Typography.HeaderMono className=" font-bold text-sm text-white">{rating}</Typography.HeaderMono>
                    {landmark.reviewCount > 0 && (
                      <Typography.HeaderMono className=" text-xs text-white/60">({landmark.reviewCount})</Typography.HeaderMono>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Lightbox ─────────────────────────────────────── */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[1000] bg-black/97 backdrop-blur-sm flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close */}
          <button
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            onClick={closeLightbox}
          >
            <X size={20} />
          </button>

          {/* Counter */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 font-mono text-xs text-white/50 bg-black/40 px-4 py-1.5 rounded-full border border-white/10">
            {lightboxIdx + 1} / {images.length}
          </div>

          {/* Prev */}
          {images.length > 1 && (
            <button
              className="absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Image */}
          <img
            src={images[lightboxIdx]}
            alt=""
            className="max-h-[88vh] max-w-[88vw] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next */}
          {images.length > 1 && (
            <button
              className="absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
            >
              <ChevronRight size={24} />
            </button>
          )}

          {/* Filmstrip */}
          {images.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 max-w-[80vw] overflow-x-auto py-1">
              {images.map((url, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setLightboxIdx(i); }}
                  className={`w-14 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    i === lightboxIdx ? "border-primary scale-110" : "border-white/20 hover:border-white/60"
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

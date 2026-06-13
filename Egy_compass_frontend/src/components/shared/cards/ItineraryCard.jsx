"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MapPin, Clock, Star, Tag, Zap } from "lucide-react";
import ItineraryStatusBadge from "@/src/modules/itinerary/components/shared/ItineraryStatusBadge";

/**
 * ItineraryCard — Reusable card for displaying an itinerary.
 * 
 * @param {object} itinerary - The itinerary data object from the backend.
 * @param {"default" | "featured"} variant - "featured" renders a taller card for bento hero cells.
 */
export default function ItineraryCard({ itinerary, variant = "default" }) {
  const t = useTranslations("Home.FeaturedItineraries");
  const tTags = useTranslations("Explore.Tags");

  // Backend already localizes title/description via x-locale header
  const title = itinerary.title || "Untitled Itinerary";
  const description = itinerary.description || "";
  const coverImage = itinerary.coverImageUrl || null;
  const totalDays = itinerary.totalDays || 1;
  const landmarkCount = itinerary.items?.length || 0;
  const price = itinerary.totalEstimatedPrice;
  const originalPrice = itinerary.totalSubtotal;
  const hasDiscount = itinerary.totalDiscount > 0;
  const tags = itinerary.tags?.slice(0, 1) || [];
  const slug = itinerary.slug || itinerary._id;

  // Grab first landmark image as fallback cover
  const fallbackImage = itinerary.items?.[0]?.landmarkId?.heroImageUrl || "/placeholder-egypt.jpg";
  const imageSrc = coverImage || fallbackImage;

  const isFeatured = variant === "featured";

  return (
    <Link href={`/itineraries/${slug}`} className="group block h-full">
      <div className={`relative h-full flex flex-col overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/50 hover:border-primary/30 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500`}>

        {/* ── Image ───────────────────────────────────────── */}
        <div className={`relative overflow-hidden shrink-0 ${isFeatured ? "h-64 lg:h-72" : "h-44"}`}>
          <img
            src={imageSrc}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Top-left: Tags */}
          {tags.length > 0 && (
            <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-background/60 backdrop-blur-md text-on-background text-[10px] font-mono font-bold uppercase tracking-wider shadow-sm"
                >
                  <Tag size={9} />
                  {tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag}
                </span>
              ))}
            </div>
          )}

          {/* Top-right: Featured badge */}
          {itinerary.isFeatured && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-on-primary text-[10px] font-mono font-bold uppercase tracking-wider shadow-md">
                <Star size={9} className="fill-on-primary" />
                {t("featured")}
              </span>
            </div>
          )}

          {/* Bottom overlay: Stats */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-background/50 backdrop-blur-md px-3 py-1.5 rounded-full">
              <Clock size={12} className="text-primary" />
              <span className="font-mono text-xs font-bold text-white">
                {totalDays} {t("days")}
              </span>
            </div>
            {landmarkCount > 0 && (
              <div className="flex items-center gap-1.5 bg-background/50 backdrop-blur-md px-3 py-1.5 rounded-full">
                <MapPin size={12} className="text-primary" />
                <span className="font-mono text-xs font-bold text-white">
                  {landmarkCount} {t("landmarks")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Content ─────────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-5 gap-3">

          {/* Status Badge & Title */}
          <div className="flex flex-col items-start gap-2">
            {itinerary.status && (
              <ItineraryStatusBadge status={itinerary.status} className="scale-90 origin-left" />
            )}
            <h3 className={`font-headline font-bold text-on-surface leading-tight group-hover:text-primary transition-colors line-clamp-2 ${isFeatured ? "text-2xl" : "text-lg"}`}>
              {title}
            </h3>
          </div>

          {/* Description — only on featured or if room */}
          {(isFeatured || variant === "default") && description && (
            <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
              {description}
            </p>
          )}

          {/* Landmark preview pills */}
          {isFeatured && itinerary.items?.slice(0, 3).map((item) => {
            const lName = item.landmarkId?.name;
            if (!lName) return null;
            return (
              <div key={item._id || item.landmarkId?._id} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="font-body text-xs text-on-surface-variant truncate">{lName}</span>
              </div>
            );
          })}

          {/* Price Row */}
          <div className="flex items-end justify-between mt-auto pt-3 border-t border-outline-variant/50">
            <div className="flex flex-col items-start">
              {hasDiscount && (
                <span className="font-body text-[11px] text-on-surface-variant line-through opacity-60 mb-0.5 whitespace-nowrap">
                  {Math.round(originalPrice).toLocaleString()} {t("EGP")}
                </span>
              )}
              <div className="flex items-baseline gap-1 whitespace-nowrap">
                <span className="font-body text-[11px] text-on-surface-variant">{t("from")}</span>
                <span className="font-headline text-lg font-black text-on-surface">
                  {Math.round(price).toLocaleString()}
                </span>
                <span className="font-body text-[11px] text-on-surface-variant">{t("EGP")}</span>
              </div>
            </div>

            {/* Discount badge */}
            {hasDiscount && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 border border-primary/20 shrink-0 mb-1">
                <Zap size={10} className="text-primary shrink-0" />
                <span className="font-mono text-[9px] font-bold text-primary uppercase whitespace-nowrap">
                  {t("save")} {Math.round((itinerary.totalDiscount / itinerary.totalSubtotal) * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>

      </div>
    </Link>
  );
}

"use client";

import React from "react";
import { Star, MapPin } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

export default function LandmarkCard({ landmark, userPreferences = [] }) {
  const locale = useLocale();
  const t = useTranslations("Home.TopDestinations");
  const tLoc = useTranslations("Locations");

  const rating = landmark.averageRating ? Number(landmark.averageRating).toFixed(1) : "New";
  
  const name = landmark.name;
  const city = landmark.location?.city || "Egypt";
  const price = landmark.ticketPrice ?? "150";

  const isMatch = landmark.tags?.some(tag => userPreferences.includes(tag.toLowerCase()));

  return (
    <Link href={`/explore/${landmark.slug || landmark._id}`}>
      <div className="group flex flex-col w-full cursor-pointer">
        
        {/* Image Container */}
        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-3 bg-surface-container">
          <img
            src={landmark.heroImageUrl || "/egypt_hero_museum.png"}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105"
          />
          
          {/* Subtle gradient for contrast if needed, but keeping it clean */}
          <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500" />
          
          {/* Top Badges */}
          <div className="absolute top-4 left-4 flex justify-between items-start z-10">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-background/70 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
                <Star size={12} className="fill-primary text-primary" />
                <span className="font-mono text-[11px] font-bold text-on-background">{rating}</span>
              </div>
              {isMatch && (
                <div className="flex items-center gap-1 bg-primary/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm animate-in fade-in zoom-in duration-300">
                  <span className="text-[10px]">✨</span>
                  <span className="font-mono text-[9px] font-black uppercase tracking-wider text-on-primary">
                    {t("match", { defaultValue: "Match" })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Area - Clean text below image */}
        <div className="flex flex-col px-1">
          {/* Location & Category Row */}
          <div className="flex items-center gap-1.5 mb-1.5 text-on-surface-variant">
            <MapPin size={14} className="text-primary" />
            <span className="font-mono text-xs uppercase tracking-wider font-semibold">
              {tLoc(city)}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-headline text-xl font-bold text-on-background leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-1">
            {name}
          </h3>

          {/* Price */}
          <div className="flex items-baseline gap-1.5 mt-auto">
            <span className="font-body text-sm text-on-surface-variant">{t("from")}</span>
            <span className="font-body text-lg font-black text-on-background">{price}</span>
            <span className="font-body text-xs text-on-surface-variant">{t("EGP")}</span>
          </div>
        </div>

      </div>
    </Link>
  );
}

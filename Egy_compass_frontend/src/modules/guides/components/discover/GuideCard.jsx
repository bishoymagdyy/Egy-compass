"use client";

import React from "react";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { Star, MapPin, Languages, Clock, User } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function GuideCard({ guide }) {
  const t = useTranslations("Guides.Directory");
  const tLang = useTranslations("Languages");
  const tCity = useTranslations("Cities");

  const name = guide.name || "Tour Guide";
  const slug = guide.slug || guide._id;
  const rating = guide.rating ? Number(guide.rating).toFixed(1) : null;
  const profileImage = guide.userId?.profileImage;

  return (
    <Link href={`/guides/${slug}`} className="block">
      <div className="group w-full text-left bg-surface-container rounded-2xl border border-outline-variant/15 overflow-hidden hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
        {/* Header with Avatar */}
        <div className="relative p-6 pb-4 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-outline-variant/20 group-hover:border-primary/40 transition-colors shrink-0 bg-surface-container-high">
            {profileImage ? (
              <img src={profileImage} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-on-surface-variant/40">
                <User size={28} />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <Typography.Headline level={3} className="text-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors">
              {name}
            </Typography.Headline>

            {/* Rating */}
            <div className="flex items-center gap-1.5 mt-1">
              {rating ? (
                <>
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-on-surface">{rating}</span>
                  {guide.reviewCount > 0 && (
                    <span className="text-xs text-on-surface-variant">({guide.reviewCount})</span>
                  )}
                </>
              ) : (
                <span className="text-xs text-on-surface-variant italic">{t("new_guide", { defaultValue: "New Guide" })}</span>
              )}
            </div>
          </div>
        </div>

        {/* Info Rows */}
        <div className="px-6 pb-4 space-y-2.5">
          {/* Languages */}
          {guide.languagesSpoken?.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-on-surface-variant">
              <Languages size={14} className="shrink-0 text-primary/70" />
              <span className="truncate">{guide.languagesSpoken.slice(0, 3).map(l => tLang(l)).join(", ")}</span>
              {guide.languagesSpoken.length > 3 && (
                <span className="text-xs">+{guide.languagesSpoken.length - 3}</span>
              )}
            </div>
          )}

          {/* Cities */}
          {guide.availableCities?.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-on-surface-variant">
              <MapPin size={14} className="shrink-0 text-primary/70" />
              <span className="truncate">{guide.availableCities.slice(0, 2).map(c => tCity(c)).join(", ")}</span>
              {guide.availableCities.length > 2 && (
                <span className="text-xs">+{guide.availableCities.length - 2}</span>
              )}
            </div>
          )}

          {/* Shift */}
          <div className="flex items-center gap-2 text-sm text-on-surface-variant">
            <Clock size={14} className="shrink-0 text-primary/70" />
            <span>{guide.shiftStart || "09:00"} — {guide.shiftEnd || "17:00"}</span>
          </div>
        </div>

        {/* Footer — Price */}
        <div className="px-6 py-4 bg-surface-container-high/50 border-t border-outline-variant/10 flex items-center justify-between">
          <span className="text-[10px] uppercase font-mono font-bold tracking-[0.2em] text-on-surface-variant/70">
            {t("hourly_rate", { defaultValue: "Hourly Rate" })}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-on-surface tracking-tight">{guide.hourlyRate?.toLocaleString() || "—"}</span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-on-surface-variant/60">EGP/hr</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Star, MapPin, Languages, Clock } from "lucide-react";

/**
 * GuideCard — Reusable card for displaying a tour guide profile.
 * Follows the same pattern as LandmarkCard and ItineraryCard.
 */
export default function GuideCard({ guide }) {
  const t = useTranslations("Home.GuideSpotlight");
  const tLoc = useTranslations("Locations");
  const tLang = useTranslations("Languages");

  // Bio is localized server-side via x-locale header
  const bio = guide.bio || "";
  const name = guide.name || "Tour Guide";
  const rating = guide.rating ? Number(guide.rating).toFixed(1) : null;
  const reviewCount = guide.reviewCount || 0;
  const languages = guide.languagesSpoken?.slice(0, 3) || [];
  const cities = guide.availableCities?.slice(0, 2) || [];
  const hourlyRate = guide.hourlyRate;
  const slug = guide.slug || guide._id;

  // Profile image from populated userId.profileImage, fallback to initials
  const profileImage = guide.userId?.profileImage;
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Link href={`/guides/${slug}`} className="group block h-full outline-none">
      <div className="relative h-full flex flex-col overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/50 hover:border-primary/40 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-1">

        {/* ── Top accent bar ──────────────────────────────── */}
        <div className="h-1 w-full bg-gradient-to-r from-primary/40 via-primary to-primary/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* ── Card Body ───────────────────────────────────── */}
        <div className="flex flex-col flex-1 p-6 gap-4">

          {/* Avatar + Name + Rating row */}
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary/10 border-2 border-outline-variant/50 group-hover:border-primary/30 transition-colors">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10">
                    <span className="font-headline text-xl font-black text-primary">{initials}</span>
                  </div>
                )}
              </div>
              {/* Available dot */}
              {guide.isAvailable && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-surface-container shadow-sm" title={t("available")} />
              )}
            </div>

            {/* Name & Rating */}
            <div className="flex-1 min-w-0">
              <h3 className="font-headline text-lg font-bold text-on-surface leading-tight group-hover:text-primary transition-colors truncate">
                {name}
              </h3>
              {rating ? (
                <div className="flex items-center gap-1.5 mt-1">
                  <Star size={13} className="fill-primary text-primary" />
                  <span className="font-mono text-sm font-bold text-on-surface">{rating}</span>
                  <span className="font-body text-xs text-on-surface-variant">
                    ({reviewCount} {t("reviews")})
                  </span>
                </div>
              ) : (
                <span className="font-mono text-xs text-on-surface-variant mt-1 block">New Guide</span>
              )}
            </div>
          </div>

          {/* Bio */}
          {bio && (
            <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
              {bio}
            </p>
          )}

          {/* Info pills */}
          <div className="flex flex-col gap-2 mt-auto">
            {/* Languages */}
            {languages.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <Languages size={13} className="text-primary shrink-0" />
                <div className="flex items-center gap-1.5 flex-wrap">
                  {languages.map((lang) => (
                    <span
                      key={lang}
                      className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant text-[10px] font-mono font-bold uppercase tracking-wide"
                    >
                      {tLang(lang)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Cities */}
            {cities.length > 0 && (
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-primary shrink-0" />
                <span className="font-body text-xs text-on-surface-variant truncate">
                  {cities.map(c => tLoc(c)).join(" · ")}
                </span>
              </div>
            )}
          </div>

          {/* Price row */}
          <div className="flex items-center justify-between pt-4 border-t border-outline-variant/50 mt-auto">
            <div className="flex items-baseline gap-1">
              <span className="font-headline text-xl font-black text-on-surface">
                {hourlyRate?.toLocaleString()}
              </span>
              <span className="font-body text-xs text-on-surface-variant">{t("EGP")}</span>
              <span className="font-body text-xs text-on-surface-variant">{t("per_hour")}</span>
            </div>
            <div className="flex items-center gap-1 text-on-surface-variant">
              <Clock size={12} />
              <span className="font-mono text-[10px] uppercase tracking-wider">{t("available")}</span>
            </div>
          </div>

        </div>
      </div>
    </Link>
  );
}

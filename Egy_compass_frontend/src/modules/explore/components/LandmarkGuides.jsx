"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Users, UserX, CheckCircle2, Star, Clock, Languages } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useLandmarkGuides } from "../hooks/useLandmarks";
import { Link } from "@/src/i18n/navigation";

/**
 * Mini selectable guide card shown inside the landmark detail page.
 */
function SelectableGuideCard({ guide, isSelected, onSelect, t }) {
  const name = guide.name || "Tour Guide";
  const rating = guide.rating ? Number(guide.rating).toFixed(1) : null;
  const profileImage = guide.userId?.profileImage;
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <button
      onClick={() => onSelect(isSelected ? null : guide)}
      className={`relative flex flex-col gap-3 p-4 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected
          ? "border-primary bg-primary/5 shadow-md shadow-primary/10 ring-1 ring-primary/30"
          : "border-outline-variant/20 bg-surface-container hover:border-primary/30 hover:shadow-sm"
      }`}
    >
      {/* Selected check */}
      {isSelected && (
        <div className="absolute top-2 right-2">
          <CheckCircle2 size={16} className="text-primary" />
        </div>
      )}

      {/* Avatar + Name */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary/10 border border-outline-variant/20 shrink-0">
          {profileImage ? (
            <img src={profileImage} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-headline text-base font-black text-primary">{initials}</span>
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-body text-sm font-semibold text-on-surface truncate">{name}</p>
          {rating ? (
            <div className="flex items-center gap-1 mt-0.5">
              <Star size={11} className="fill-primary text-primary" />
              <span className="font-mono text-xs font-bold text-on-surface">{rating}</span>
              <span className="font-body text-[10px] text-on-surface-variant">
                ({guide.reviewCount})
              </span>
            </div>
          ) : (
            <span className="font-mono text-[10px] text-on-surface-variant">New Guide</span>
          )}
        </div>
      </div>

      {/* Languages & View Profile */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-1.5 flex-wrap flex-1">
          {guide.languagesSpoken?.length > 0 && (
            <>
              <Languages size={11} className="text-primary shrink-0" />
              {guide.languagesSpoken.slice(0, 2).map((lang) => (
                <span
                  key={lang}
                  className="px-1.5 py-0.5 rounded-full bg-surface-container-highest text-[9px] font-mono font-bold uppercase tracking-wide text-on-surface-variant"
                >
                  {lang}
                </span>
              ))}
            </>
          )}
        </div>
        
        <Link 
          href={`/guides/${guide.slug || guide._id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-[10px] font-mono font-bold uppercase tracking-widest text-primary hover:underline"
        >
          View Profile
        </Link>
      </div>

      {/* Shift + Rate */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-on-surface-variant">
          <Clock size={11} className="text-primary" />
          <span className="font-mono text-[10px]">
            {guide.shiftStart} – {guide.shiftEnd}
          </span>
        </div>
        <span className="font-headline text-sm font-black text-on-surface">
          {guide.hourlyRate?.toLocaleString()}{" "}
          <span className="font-body text-[10px] font-normal text-on-surface-variant">EGP/hr</span>
        </span>
      </div>
    </button>
  );
}

/**
 * Self-Guided card — always shown as the first option.
 */
function SelfGuidedCard({ isSelected, onSelect, t }) {
  return (
    <button
      onClick={() => onSelect(isSelected ? null : "self")}
      className={`relative flex flex-col gap-2 p-4 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected
          ? "border-primary bg-primary/5 shadow-md shadow-primary/10 ring-1 ring-primary/30"
          : "border-outline-variant/20 bg-surface-container hover:border-primary/30 hover:shadow-sm"
      }`}
    >
      {isSelected && (
        <div className="absolute top-2 right-2">
          <CheckCircle2 size={16} className="text-primary" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-surface-variant/30 border border-outline-variant/20 flex items-center justify-center shrink-0">
          <Users size={18} className="text-on-surface-variant" />
        </div>
        <div>
          <p className="font-body text-sm font-semibold text-on-surface">
            {t("self_guided", { defaultValue: "Self-Guided" })}
          </p>
          <p className="font-mono text-[10px] text-on-surface-variant">
            {t("self_guided_free", { defaultValue: "No guide fee" })}
          </p>
        </div>
      </div>
    </button>
  );
}

/**
 * LandmarkGuides — Selectable guide grid.
 *
 * Props:
 *  - landmarkId: string
 *  - selectedDate: string | null (YYYY-MM-DD) — used to filter guides by workday
 *  - selectedGuide: guide object | "self" | null
 *  - onSelectGuide: (guide | "self" | null) => void
 */
export default function LandmarkGuides({
  landmarkId,
  selectedDate,
  selectedGuide,
  onSelectGuide,
}) {
  const t = useTranslations("Explore.Detail");

  const { data, isLoading, isError } = useLandmarkGuides(landmarkId, {
    date: selectedDate ?? undefined,
  });

  if (isError) return null;

  const guides = data?.results ?? [];
  const hasGuides = guides.length > 0;
  const dateFiltered = !!selectedDate;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
          <Users size={18} className="text-primary" />
        </div>
        <div>
          <Typography.Headline level={4} className="text-base font-black text-on-surface">
            {t("guides_title")}
          </Typography.Headline>
          <p className="font-mono text-[10px] uppercase tracking-widest text-on-surface-variant/60">
            {dateFiltered
              ? t("guides_filtered_notice", { defaultValue: "Filtered by selected date" })
              : t("guides_all_notice", { defaultValue: "All available guides" })}
          </p>
        </div>
      </div>

      {/* Loading skeletons */}
      {isLoading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-outline-variant/20 bg-surface-container p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                <div className="flex flex-col gap-2 flex-1">
                  <Skeleton className="h-4 w-3/4 rounded-full" />
                  <Skeleton className="h-3 w-1/2 rounded-full" />
                </div>
              </div>
              <Skeleton className="h-3 w-full rounded-full" />
              <Skeleton className="h-3 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Grid: Self-Guided + guides */}
      {!isLoading && (
        <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-2" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
          {/* Self-Guided always first */}
          <SelfGuidedCard
            isSelected={selectedGuide === "self"}
            onSelect={onSelectGuide}
            t={t}
          />

          {/* Guide cards */}
          {guides.map((guide) => (
            <SelectableGuideCard
              key={guide._id}
              guide={guide}
              isSelected={selectedGuide?._id === guide._id}
              onSelect={onSelectGuide}
              t={t}
            />
          ))}
        </div>
      )}

      {/* Empty state: no guides for the selected date */}
      {!isLoading && !hasGuides && dateFiltered && (
        <div className="flex flex-col items-center justify-center gap-3 py-10 rounded-2xl border border-dashed border-outline-variant/30 bg-surface-container-low text-center">
          <UserX size={32} className="text-on-surface-variant/30" />
          <Typography.Body className="text-on-surface-variant/60 text-sm">
            {t("no_guides_for_date", {
              defaultValue: "No guides available for the selected date. You can proceed self-guided.",
            })}
          </Typography.Body>
        </div>
      )}

      {/* Empty state: no guides at all for this landmark */}
      {!isLoading && !hasGuides && !dateFiltered && (
        <div className="flex flex-col items-center justify-center gap-3 py-10 rounded-2xl border border-dashed border-outline-variant/30 bg-surface-container-low text-center">
          <UserX size={32} className="text-on-surface-variant/30" />
          <Typography.Body className="text-on-surface-variant/60 text-sm">
            {t("no_guides")}
          </Typography.Body>
        </div>
      )}
    </div>
  );
}

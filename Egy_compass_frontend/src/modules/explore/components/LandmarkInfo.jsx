"use client";

import React, { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import AvailabilityCalendar from "./AvailabilityCalendar";
import { MapPin, Clock, Tag, Ticket, Timer, Star, ListPlus, ArrowRight, User } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { StarRating } from "@/src/components/shared/ui/StarRating";
import AddToItineraryModal from "./AddToItineraryModal";
import LoginRequiredModal from "./LoginRequiredModal";
import LandmarkGuides from "./LandmarkGuides";
import { useAuthStore } from "@/src/stores/authStore";
import { useMyProfile } from "@/src/modules/tourist/hooks/useTourist";
import { Typography } from "@/src/components/shared/ui/Typography";

/**
 * InfoRow — Reusable icon + label + value row for the sidebar.
 */
function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={16} className="text-primary" />
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-on-surface-variant/60">{label}</p>
        <div className="font-body text-sm text-on-surface leading-snug">{children}</div>
      </div>
    </div>
  );
}

/**
 * LandmarkInfo — Premium sticky sidebar.
 *
 * Props:
 *  - landmark
 *  - isLoading
 *  - selectedDate: { date: string, remaining: number } | null  (lifted from page)
 *  - onSelectDate: (dateObj) => void
 *  - onSelectGuide: (guide) => void
 */
export default function LandmarkInfo({ landmark, isLoading, selectedDate, onSelectDate, selectedGuide, onSelectGuide }) {
  const t = useTranslations("Explore.Detail");
  const tLoc = useTranslations("Locations");
  const tTags = useTranslations("Explore.Tags");
  const locale = useLocale();
  const router = useRouter();

  const [showItineraryModal, setShowItineraryModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeState, setActiveState] = useState(1);

  const [selectedTime, setSelectedTime] = useState("");
  const { role, isAuthenticated } = useAuthStore();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {/* Price card skeleton */}
        <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-3 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
        {/* Info card skeleton */}
        <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-start gap-4">
              <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
              <div className="flex flex-col gap-2 flex-1">
                <Skeleton className="h-2.5 w-16 rounded-full" />
                <Skeleton className="h-3.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { data: profile } = useMyProfile({ enabled: isAuthenticated });
  const preferences = profile?.travelPreferences || [];

  const canBook = !role || role === "Tourist";
  const tags = landmark.tags || [];
  const openingHours = landmark.openingHours || null;
  const duration = landmark.defaultDurationMinutes;
  const rating = landmark.averageRating ? Number(landmark.averageRating).toFixed(1) : null;

  // ── Price calculation ──────────────────────────────────────────
  const ticketPrice = landmark.ticketPrice || 0;
  const groupSize = 1; // default, will be editable on checkout page
  const ticketSubtotal = ticketPrice * groupSize;

  const guideRate =
    selectedGuide && selectedGuide !== "self" && selectedGuide.hourlyRate && duration
      ? Math.round(selectedGuide.hourlyRate * (duration / 60))
      : 0;

  const total = ticketSubtotal + guideRate;
  const hasGuideSelected = selectedGuide !== null;
  const hasDateSelected = !!selectedDate;

  // ── Checkout navigation ────────────────────────────────────────
  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    const params = new URLSearchParams();
    params.set("landmarkId", landmark._id);
    params.set("date", selectedDate.date);
    params.set("time", selectedTime);
    params.set("groupSize", String(groupSize));
    if (selectedGuide && selectedGuide !== "self") {
      params.set("guideId", selectedGuide._id);
    }
    router.push(`/${locale}/checkout/booking?${params.toString()}`);
  };

  const handleAddToItinerary = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setShowItineraryModal(true);
  };

  const availableTimes = React.useMemo(() => {
    const defaultSlots = ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"];
    if (!landmark?.openingHours || !landmark?.defaultDurationMinutes) return defaultSlots;

    const openingStr = landmark.openingHours.toLowerCase();
    const duration = landmark.defaultDurationMinutes;

    if (openingStr.includes("24 hours")) {
      const slots = [];
      const interval = Math.max(1, Math.floor(duration / 60));
      for (let i = 8; i < 20; i += interval) { // Generate from 8am to 8pm
        const hour = i % 12 === 0 ? 12 : i % 12;
        const ampm = i < 12 ? "AM" : "PM";
        slots.push(`${hour.toString().padStart(2, '0')}:00 ${ampm}`);
      }
      return slots;
    }

    const timeRegex = /(\d{1,2}):(\d{2})\s*(am|pm)?/ig;
    const matches = [...landmark.openingHours.matchAll(timeRegex)];
    
    if (matches.length >= 2) {
      const parseMin = (match) => {
        let h = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        const ampm = match[3] ? match[3].toUpperCase() : null;
        if (ampm === "PM" && h !== 12) h += 12;
        if (ampm === "AM" && h === 12) h = 0;
        return h * 60 + m;
      };

      const startMin = parseMin(matches[0]);
      let endMin = parseMin(matches[1]);
      
      // If endMin is less than startMin, it might cross midnight (e.g. 9 PM to 2 AM)
      if (endMin < startMin) endMin += 24 * 60;

      if (duration <= 0) return defaultSlots;

      const slots = [];
      let currentMin = startMin;
      
      while (currentMin + duration <= endMin) {
        let h = Math.floor(currentMin / 60) % 24;
        let m = currentMin % 60;
        const ampm = h >= 12 ? "PM" : "AM";
        const displayH = h % 12 === 0 ? 12 : h % 12;
        slots.push(`${displayH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`);
        currentMin += duration;
      }
      return slots.length > 0 ? slots : defaultSlots;
    }
    
    return defaultSlots;
  }, [landmark?.openingHours, landmark?.defaultDurationMinutes]);

  return (
    <>
    <div className="flex flex-col gap-5">
      
      {/* 🟢 STATE 1 — DEFAULT DISCOVERY */}
      {activeState === 1 && (
        <div className="p-4 lg:p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
          
          {/* Price Card */}
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-end gap-1.5">
                <span className="font-headline text-4xl font-black text-on-surface">
                  {ticketPrice.toLocaleString()}
                </span>
                <span className="font-body text-sm text-on-surface-variant mb-1.5">{t("EGP")}</span>
              </div>
              <Typography.Body className=" text-xs text-on-surface-variant/60">{t("per_person")}</Typography.Body>
            </div>
            {rating && (
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1">
                  <Star size={14} className="fill-primary text-primary" />
                  <Typography.HeaderMono className=" font-black text-sm text-on-surface">{rating}</Typography.HeaderMono>
                </div>
                <StarRating rating={Number(landmark.averageRating)} size="sm" />
                {landmark.reviewCount > 0 && (
                  <Typography.HeaderMono className=" text-[9px] text-on-surface-variant/50 uppercase tracking-widest">
                    {landmark.reviewCount} reviews
                  </Typography.HeaderMono>
                )}
              </div>
            )}
          </div>

          <div className="h-px bg-outline-variant/10" />

          {/* Info List inside State 1 */}
          <div className="flex flex-col gap-5">
            {openingHours && (
              <InfoRow icon={Clock} label={t("opening_hours")}>
                <span dir="ltr">{openingHours.replace("AM", t("am")).replace("PM", t("pm"))}</span>
              </InfoRow>
            )}
            {duration && (
              <InfoRow icon={Timer} label={t("duration")}>
                {duration} {t("min")}
              </InfoRow>
            )}
            <InfoRow icon={MapPin} label={t("location")}>
              {[landmark.location?.city ? tLoc(landmark.location.city) : null, landmark.location?.country ? tLoc(landmark.location.country) : null].filter(Boolean).join(", ") || tLoc("Egypt")}
            </InfoRow>
            {tags.filter(tag => tTags.has?.(tag.toLowerCase())).length > 0 && (
              <InfoRow icon={Tag} label={t("tags")}>
                <span className="text-sm">{tags.filter(tag => tTags.has?.(tag.toLowerCase())).map(tag => tTags(tag.toLowerCase())).join(", ")}</span>
              </InfoRow>
            )}
          </div>

          {canBook && (
            <button
              onClick={() => setActiveState(2)}
              className="mt-2 w-full py-3.5 rounded-xl font-headline font-black text-sm bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all"
            >
              {t("check_availability")}
            </button>
          )}
        </div>
      )}

      {/* 🟢 STATE 2 — DATE */}
      {activeState === 2 && (
        <div className="p-4 lg:p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
          {/* Back Button Header */}
          <button 
            onClick={() => setActiveState(1)}
            className="self-start flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors mb-2"
          >
            ← Back
          </button>

          <AvailabilityCalendar
            landmarkId={landmark._id}
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
          />

          {hasDateSelected && (
            <button
              onClick={() => setActiveState(3)}
              className="mt-2 w-full py-3.5 rounded-xl font-headline font-black text-sm bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2 animate-in fade-in slide-in-from-bottom-2"
            >
              {t("continue_to_time")} <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}

      {/* 🟢 STATE 3 — TIME */}
      {activeState === 3 && hasDateSelected && (
        <div className="p-4 lg:p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
          {/* Back Button Header */}
          <button 
            onClick={() => setActiveState(2)}
            className="self-start flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors mb-2"
          >
            ← Back
          </button>



          <div className="flex flex-col gap-3">
            <Typography.Headline level={4} className="text-sm font-bold">{t("pick_time")}</Typography.Headline>
            
            {/* Pill-Based Time Picker */}
            <div className="grid grid-cols-2 gap-2">
              {availableTimes.map((time) => {
                const displayTime = time.replace("AM", t("am")).replace("PM", t("pm"));
                return (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-2 px-4 rounded-full font-mono text-xs font-bold transition-all border ${
                      selectedTime === time
                        ? "bg-primary text-on-primary border-primary shadow-md shadow-primary/20"
                        : "bg-surface-container-high border-outline-variant/20 text-on-surface hover:border-primary/40"
                    }`}
                  >
                    {displayTime}
                  </button>
                );
              })}
            </div>

            {selectedTime && (
              <div className="pt-4 border-t border-outline-variant/10 flex flex-col gap-3">
                <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
                  <span className="font-mono text-xs font-bold text-primary">
                    {selectedDate.date} • {selectedTime.replace("AM", t("am")).replace("PM", t("pm"))}
                  </span>
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary text-[10px]">✓</div>
                </div>
                <button
                  onClick={() => setActiveState(4)}
                  className="w-full py-3.5 rounded-xl font-headline font-black text-sm bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  {t("see_available_guides")} <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🟢 STATE 4 — PICK A GUIDE & CHECKOUT */}
      {activeState === 4 && (
        <div className="p-4 lg:p-6 rounded-2xl bg-surface-container border border-outline-variant/10 flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
          {/* Back Button Header */}
          <button 
            onClick={() => setActiveState(3)}
            className="self-start flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors"
          >
            ← Back
          </button>
          


          <LandmarkGuides 
            landmarkId={landmark._id} 
            selectedDate={selectedDate?.date} 
            selectedGuide={selectedGuide} 
            onSelectGuide={onSelectGuide} 
          />

          {hasGuideSelected && (
            <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant/10 animate-in fade-in duration-300">
              <div className="flex flex-col gap-2 p-3 rounded-xl bg-surface-container-high border border-outline-variant/20">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-on-surface-variant">{t("ticket_price", { defaultValue: "Ticket" })} × {groupSize}</span>
                  <span className="font-bold text-on-surface">{ticketSubtotal.toLocaleString()} {t("EGP")}</span>
                </div>
                {guideRate > 0 && (
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-on-surface-variant">{t("guide_fee", { defaultValue: "Guide Fee" })}</span>
                    <span className="font-bold text-on-surface">{guideRate.toLocaleString()} {t("EGP")}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-mono border-t border-outline-variant/10 pt-2 mt-1">
                  <span className="font-bold text-on-surface uppercase tracking-wider">{t("total", { defaultValue: "Total" })}</span>
                  <span className="font-black text-primary">{total.toLocaleString()} {t("EGP")}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleAddToItinerary}
                  className="w-full h-11 rounded-xl font-mono text-[10px] uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary"
                >
                  <ListPlus size={16} />
                  {t("add_to_itinerary", { defaultValue: "Add to Itinerary" })}
                </button>
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full py-3.5 rounded-xl font-headline font-black text-sm transition-all flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                >
                  {t("proceed_checkout", { defaultValue: "Proceed to Checkout" })}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>

    {/* ── Add to Itinerary Modal ── */}
    {canBook && showItineraryModal && (
      <AddToItineraryModal
        landmark={landmark}
        preselectedDate={selectedDate?.date}
        preselectedTime={selectedTime}
        onClose={() => setShowItineraryModal(false)}
      />
    )}

    {/* ── Login Required Modal ── */}
    {showLoginModal && (
      <LoginRequiredModal onClose={() => setShowLoginModal(false)} />
    )}
  </>
  );
}

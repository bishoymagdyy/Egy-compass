"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { Calendar, Clock, MapPin, Users, Ticket, User as UserIcon } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function OrderSummaryPanel({ landmark, guide, date, time, groupSize }) {
  const t = useTranslations("Explore.Checkout");
  const tLoc = useTranslations("Locations");
  const locale = useLocale();

  const ticketPrice = landmark?.ticketPrice || 0;
  const ticketSubtotal = ticketPrice * groupSize;
  
  const duration = landmark?.defaultDurationMinutes || 0;
  const guideRate = guide && guide.hourlyRate && duration
    ? Math.round(guide.hourlyRate * (duration / 60))
    : 0;

  const total = ticketSubtotal + guideRate;

  return (
    <div className="bg-surface-container border border-outline-variant/10 rounded-2xl p-6 sticky top-24">
      <Typography.Headline level={4} className="font-serif italic mb-6 text-on-surface">
        {t("order_summary", { defaultValue: "Order Summary" })}
      </Typography.Headline>

      {/* Landmark Info */}
      <div className="flex gap-4 mb-6 pb-6 border-b border-outline-variant/10">
        {landmark?.images?.[0] && (
          <div className="w-20 h-20 rounded-xl bg-surface-container-highest overflow-hidden shrink-0">
            <img src={landmark.images[0].url} alt={landmark.name?.en || 'Landmark'} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex flex-col justify-center">
          <Typography.Headline level={5} className="font-bold text-on-surface line-clamp-2">
            {landmark?.name?.[locale] || landmark?.name?.en || t("landmark_tour", { defaultValue: "Landmark Tour" })}
          </Typography.Headline>
          <Typography.Body className="text-xs text-on-surface-variant mt-1 flex items-center gap-1">
            <MapPin size={12} />
            {landmark?.location?.city ? tLoc(landmark.location.city) : tLoc("Egypt")}
          </Typography.Body>
        </div>
      </div>

      {/* Booking Details */}
      <div className="flex flex-col gap-3 mb-6 pb-6 border-b border-outline-variant/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
            <Calendar size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant/60">{t("date", { defaultValue: "Date" })}</span>
            <span className="text-sm font-medium text-on-surface">{date}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
            <Clock size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant/60">{t("time", { defaultValue: "Time" })}</span>
            <span className="text-sm font-medium text-on-surface">{time}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
            <Users size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant/60">{t("group_size", { defaultValue: "Group Size" })}</span>
            <span className="text-sm font-medium text-on-surface">{groupSize} {groupSize === 1 ? t("person", { defaultValue: "Person" }) : t("people", { defaultValue: "People" })}</span>
          </div>
        </div>

        {guide && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0 overflow-hidden">
              {guide.userId?.profileImage ? (
                <img src={guide.userId.profileImage} alt={guide.name} className="w-full h-full object-cover" />
              ) : (
                <UserIcon size={16} />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant/60">{t("tour_guide", { defaultValue: "Tour Guide" })}</span>
              <span className="text-sm font-medium text-on-surface">{guide.name}</span>
            </div>
          </div>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="flex flex-col gap-2 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-on-surface-variant flex items-center gap-1.5"><Ticket size={14}/> {t("tickets", { defaultValue: "Tickets" })} ({groupSize})</span>
          <span className="font-medium text-on-surface">{ticketSubtotal.toLocaleString()} {t("egp", { defaultValue: "EGP" })}</span>
        </div>
        
        {guideRate > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-on-surface-variant flex items-center gap-1.5"><UserIcon size={14}/> {t("guide_fee", { defaultValue: "Guide Fee" })}</span>
            <span className="font-medium text-on-surface">{guideRate.toLocaleString()} {t("egp", { defaultValue: "EGP" })}</span>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="flex justify-between items-center pt-4 border-t border-outline-variant/20">
        <span className="text-sm font-bold uppercase tracking-widest text-on-surface">{t("total", { defaultValue: "Total" })}</span>
        <div className="flex items-end gap-1">
          <span className="text-2xl font-black text-primary leading-none">{total.toLocaleString()}</span>
          <span className="text-xs font-bold text-primary/70 mb-0.5">{t("egp", { defaultValue: "EGP" })}</span>
        </div>
      </div>
    </div>
  );
}

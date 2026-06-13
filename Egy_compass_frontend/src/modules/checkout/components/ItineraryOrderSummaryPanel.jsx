"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Calendar, MapPin, Zap, ShoppingBag } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function ItineraryOrderSummaryPanel({ itinerary }) {
  const t = useTranslations("Explore.Checkout");

  const subtotal = itinerary?.totalSubtotal || 0;
  const discount = itinerary?.totalDiscount || 0;
  const total = itinerary?.totalEstimatedPrice || 0;
  const stopsCount = itinerary?.items?.length || 0;

  // Find the earliest date in the itinerary for the display
  const startDate = itinerary?.items?.reduce((earliest, item) => {
    if (!item.date) return earliest;
    const itemDate = new Date(item.date);
    return !earliest || itemDate < earliest ? itemDate : earliest;
  }, null);

  const formattedDate = startDate 
    ? startDate.toLocaleDateString()
    : "TBD";

  return (
    <div className="bg-surface-container border border-outline-variant/10 rounded-2xl p-6 sticky top-24">
      <Typography.Headline level={4} className="font-serif italic mb-6 text-on-surface flex items-center gap-2">
        <ShoppingBag size={20} className="text-primary" />
        {t("order_summary", { defaultValue: "Order Summary" })}
      </Typography.Headline>

      {/* Itinerary Info */}
      <div className="flex flex-col gap-3 mb-6 pb-6 border-b border-outline-variant/10">
        <Typography.Headline level={5} className="font-bold text-on-surface line-clamp-2">
          {itinerary?.title || "Custom Itinerary Package"}
        </Typography.Headline>
        <Typography.Body className="text-xs text-on-surface-variant flex items-center gap-1">
          <MapPin size={12} />
          {stopsCount} {stopsCount === 1 ? "Stop" : "Stops"}
        </Typography.Body>
      </div>

      {/* Booking Details */}
      <div className="flex flex-col gap-3 mb-6 pb-6 border-b border-outline-variant/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
            <Calendar size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono uppercase tracking-widest text-on-surface-variant/60">{t("date", { defaultValue: "Start Date" })}</span>
            <span className="text-sm font-medium text-on-surface">{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="flex flex-col gap-2 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-on-surface-variant">{t("subtotal", { defaultValue: "Subtotal" })}</span>
          <span className="font-medium text-on-surface">{subtotal.toLocaleString()} {t("egp", { defaultValue: "EGP" })}</span>
        </div>
        
        {discount > 0 && (
          <div className="flex justify-between text-sm text-primary">
            <span className="flex items-center gap-1.5"><Zap size={14}/> {t("discount", { defaultValue: "Package Discount" })}</span>
            <span className="font-medium">-{discount.toLocaleString()} {t("egp", { defaultValue: "EGP" })}</span>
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

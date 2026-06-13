"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Clock, MapPin, Users } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Link } from "@/src/i18n/navigation";
import { format } from "date-fns";

export function UpcomingTours({ tours, isLoading }) {
  const t = useTranslations("Dashboard.Guide");

  if (isLoading) {
    return (
      <div className="p-8 bg-surface-container rounded-2xl text-center border border-outline-variant/10">
        <Typography.HeaderMono className="text-xs opacity-50 uppercase tracking-widest animate-pulse">
          {t("loading_tours") || "Loading Schedule..."}
        </Typography.HeaderMono>
      </div>
    );
  }

  if (!tours || tours.length === 0) {
    return (
      <div className="p-12 bg-surface-container rounded-2xl text-center border border-dashed border-outline-variant/30 flex flex-col items-center justify-center">
        <Clock className="w-12 h-12 text-on-surface/20 mb-4" />
        <Typography.Headline level={4} className="mb-2 opacity-80">
          {t("no_upcoming_tours") || "No Upcoming Tours"}
        </Typography.Headline>
        <Typography.Body className="opacity-50 text-sm max-w-sm">
          {t("no_upcoming_desc") || "You don't have any tours assigned in the immediate future. Check back later or update your availability."}
        </Typography.Body>
      </div>
    );
  }

  return (
    <div className="bg-surface-container rounded-2xl border border-outline-variant/10 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-outline-variant/10 flex items-center justify-between">
        <Typography.Headline level={3} className="font-headline italic text-primary">
          {t("next_tours_title") || "Next Up"}
        </Typography.Headline>
        <Link href="/bookings">
          <Button variant="ghost" size="sm" className="text-primary">
            {t("view_all") || "View All"}
          </Button>
        </Link>
      </div>

      <div className="relative p-4 md:p-6 flex flex-col gap-4">
        {/* Subtle timeline line connecting them all */}
        <div className="absolute left-12 md:left-16 top-10 bottom-10 w-px bg-gradient-to-b from-primary/30 via-primary/10 to-transparent z-0 hidden md:block" />

        {tours.map((tour, idx) => (
          <div key={tour._id} className="relative z-10 group p-4 md:p-6 flex flex-col md:flex-row gap-6 md:items-center bg-surface-container/50 hover:bg-surface-container-high rounded-2xl border border-outline-variant/10 transition-all duration-500 hover:shadow-lg hover:border-primary/30 backdrop-blur-sm overflow-hidden">
            
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            {/* Date & Time Block */}
            <div className="flex-shrink-0 relative flex flex-col items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-background rounded-2xl border border-primary/20 shadow-inner group-hover:bg-primary/10 transition-colors duration-500 z-10">
              <Typography.Headline level={4} className="text-primary leading-none">
                {format(new Date(tour.date), "dd")}
              </Typography.Headline>
              <Typography.HeaderMono className="text-[10px] text-primary/70 uppercase tracking-widest mt-1">
                {format(new Date(tour.date), "MMM")}
              </Typography.HeaderMono>
            </div>

            {/* Tour Info */}
            <div className="flex-grow z-10">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-primary opacity-70 group-hover:opacity-100 transition-opacity" />
                <Typography.Headline level={5} className="font-semibold group-hover:text-primary transition-colors duration-300">
                  {tour.landmarkId?.name || "Unknown Landmark"}
                </Typography.Headline>
              </div>
              
              <div className="flex flex-wrap gap-4 mt-3">
                <div className="flex items-center gap-2 opacity-70 bg-background/50 px-3 py-1.5 rounded-lg border border-outline-variant/5 group-hover:border-primary/10 transition-colors">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <Typography.Body className="text-xs font-mono">
                    {tour.time || "10:00 AM"} ({tour.durationMinutes || 120}m)
                  </Typography.Body>
                </div>
                <div className="flex items-center gap-2 opacity-70 bg-background/50 px-3 py-1.5 rounded-lg border border-outline-variant/5 group-hover:border-primary/10 transition-colors">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <Typography.Body className="text-xs font-mono">
                    {tour.groupSize || 1} {tour.groupSize === 1 ? "Pax" : "Pax"}
                  </Typography.Body>
                </div>
              </div>
            </div>

            {/* Action */}
            <div className="flex-shrink-0 z-10 opacity-0 md:opacity-100 md:translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
              <Link href={`/bookings/${tour._id}`}>
                <Button variant="outline" size="sm" className="w-full md:w-auto border-primary/30 hover:bg-primary hover:text-on-primary">
                  {t("view_details") || "View Details"}
                </Button>
              </Link>
            </div>
            
          </div>
        ))}
      </div>
    </div>
  );
}

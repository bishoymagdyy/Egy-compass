import React from "react";
import { format } from "date-fns";
import { Calendar, Clock, Users, Info } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useLocale } from "next-intl";

export function BookingHeader({ booking, t }) {
  const locale = useLocale();
  const langCode = locale.toUpperCase();
  const duration = booking.durationMinutes || 0;
  
  const landmark = booking.landmarkId || {};
  const translation = landmark.translations?.find(tr => tr.languageCode === langCode);
  const localizedName = translation?.localizedName || landmark.name;
  
  // Also try to localize the city if possible, though currently city is under location
  const city = landmark.location?.city || "Egypt";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Typography.Headline level={1} className="text-on-surface text-4xl md:text-5xl font-bold tracking-tight mb-2">
          {localizedName}
        </Typography.Headline>
        <p className="text-on-surface/60 text-lg flex items-center gap-2">
          {city}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-surface-container-low rounded-2xl p-6 border border-outline-variant/30 shadow-sm">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface/50 uppercase tracking-wider flex items-center gap-1">
            <Calendar size={14} /> {t("date", { defaultValue: "Date" })}
          </span>
          <span className="font-medium text-on-surface">
            {booking.date ? format(new Date(booking.date), "MMM do, yyyy") : "Pending"}
          </span>
        </div>
        
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface/50 uppercase tracking-wider flex items-center gap-1">
            <Clock size={14} /> {t("time", { defaultValue: "Time" })}
          </span>
          <span className="font-medium text-on-surface">
            {booking.time || "Open Day"}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface/50 uppercase tracking-wider flex items-center gap-1">
            <Users size={14} /> {t("group_size", { defaultValue: "Guests" })}
          </span>
          <span className="font-medium text-on-surface">
            {booking.groupSize} {t("people", { defaultValue: "People" })}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-on-surface/50 uppercase tracking-wider flex items-center gap-1">
            <Info size={14} /> {t("duration", { defaultValue: "Duration" })}
          </span>
          <span className="font-medium text-on-surface">
            ~{duration / 60} {t("hours", { defaultValue: "Hours" })}
          </span>
        </div>
      </div>
    </div>
  );
}

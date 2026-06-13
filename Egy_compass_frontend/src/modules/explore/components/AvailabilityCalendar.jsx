"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useLandmarkAvailability } from "../hooks/useLandmarks";

// Helper to get local date string YYYY-MM-DD
const toISODate = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
};

export default function AvailabilityCalendar({ landmarkId, selectedDate, onSelectDate, compact = false }) {
  const t = useTranslations("Explore.Availability");

  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Calculate start and end of the current month
  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

  const fromDate = toISODate(startOfMonth);
  const toDate = toISODate(endOfMonth);

  const { data: calendarData, isLoading } = useLandmarkAvailability(landmarkId, fromDate, toDate);

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  // Generate calendar grid
  const daysInMonth = endOfMonth.getDate();
  const startingDayOfWeek = startOfMonth.getDay() === 0 ? 6 : startOfMonth.getDay() - 1; // 0 = Mon, 6 = Sun

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1);
    return toISODate(d);
  });

  const blanks = Array.from({ length: startingDayOfWeek }, (_, i) => i);

  const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const weekDays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  const todayStr = toISODate(new Date());

  const handleDateClick = (dateStr, dayData, isAvailable) => {
    if (isAvailable) {
      onSelectDate({ date: dateStr, remaining: dayData?.remaining });
    }
  };

  return (
    <div className={`flex flex-col ${compact ? "gap-2 p-3" : "gap-3 lg:gap-4 lg:p-5 p-4"} rounded-2xl bg-surface-container border border-outline-variant/10`}>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon size={16} className="text-primary" />
          <Typography.HeaderMono className="text-[12px] uppercase font-bold tracking-widest text-on-surface">
            {t("title")}
          </Typography.HeaderMono>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mt-2">
        <button onClick={prevMonth} className="p-1 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
          <ChevronLeft size={18} />
        </button>
        <Typography.Headline level={3} className="text-sm font-bold">
          {t(monthNames[currentMonth.getMonth()])} {currentMonth.getFullYear()}
        </Typography.Headline>
        <button onClick={nextMonth} className="p-1 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mt-2 text-center">
        {weekDays.map(day => (
          <span key={day} className="text-[10px] font-mono uppercase text-on-surface-variant/60 font-bold">
            {t(day)}
          </span>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mt-1">
        {blanks.map(b => (
          <div key={`blank-${b}`} className={`${compact ? "h-7 sm:h-8" : "h-9 sm:h-10"} w-full`} />
        ))}

        {daysArray.map((dateStr) => {
          const isPast = dateStr < todayStr;
          const dayData = calendarData ? calendarData[dateStr] : null;

          let stateClass = "bg-surface-container-low text-on-surface hover:bg-surface-container-high cursor-pointer";
          let stateTitle = t("available");
          let isAvailable = false;

          if (isLoading) {
            return <Skeleton key={dateStr} className="h-9 sm:h-10 w-full rounded-lg" />;
          }

          if (isPast) {
            stateClass = "opacity-30 pointer-events-none";
            stateTitle = "";
          } else if (landmarkId) {
            // Landmark-specific availability logic
            if (dayData?.closed) {
              stateClass = "bg-surface-container-lowest text-on-surface-variant/30 pointer-events-none";
              stateTitle = t("closed");
            } else if (dayData?.soldOut) {
              stateClass = "bg-error/10 text-error line-through pointer-events-none";
              stateTitle = t("sold_out");
            } else if (dayData) {
              isAvailable = true;
              stateTitle = `${dayData.remaining} ${t("spots_left")}`;
              if (selectedDate?.date === dateStr) {
                stateClass = "bg-primary text-on-primary font-black shadow-md shadow-primary/20 scale-105";
              } else {
                stateClass = "bg-primary/10 text-primary hover:bg-primary/20 font-bold border border-primary/20";
              }
            }
          } else {
            // Generic date picker logic
            isAvailable = true;
            stateTitle = "Select Date";
            if (selectedDate?.date === dateStr) {
              stateClass = "bg-primary text-on-primary font-black shadow-md shadow-primary/20 scale-105";
            } else {
              stateClass = "bg-surface-container border border-outline-variant/30 text-on-surface hover:border-primary/50 font-bold";
            }
          }

          return (
            <div
              key={dateStr}
              title={stateTitle}
              onClick={() => handleDateClick(dateStr, dayData, isAvailable)}
              className={`${compact ? "h-7 sm:h-8" : "h-9 sm:h-10"} w-full flex items-center justify-center rounded-lg text-xs transition-all ${stateClass} ${isAvailable ? 'cursor-pointer' : ''}`}
            >
              {parseInt(dateStr.split("-")[2])}
            </div>
          );
        })}
      </div>

      {/* Legend (Only if landmarkId is provided) */}
      {landmarkId && (
        <div className="flex items-center justify-between mt-1 text-[10px] font-mono text-on-surface-variant pb-3 border-b border-outline-variant/10">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary/40" /> {t("available")}</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-error/40" /> {t("sold_out")}</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-surface-container-highest" /> {t("closed")}</div>
        </div>
      )}

      {/* Booking Selection Area (Only if landmarkId is provided) */}
      {landmarkId && (
        <div className="mt-2 flex flex-col gap-3">
          {selectedDate ? (
            <div className="flex items-center justify-between bg-primary/5 p-3 rounded-xl border border-primary/10">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-primary tracking-widest">{t("selected")}</span>
                <span className="text-sm font-bold text-on-surface">{selectedDate.date}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs font-mono text-on-surface-variant">{selectedDate.remaining} {t("spots")}</span>
              </div>
            </div>
          ) : (
            <div className="p-3 text-center border border-dashed border-outline-variant/30 rounded-xl bg-surface-container-lowest">
              <span className="text-xs text-on-surface-variant font-medium">{t("select_a_date")}</span>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

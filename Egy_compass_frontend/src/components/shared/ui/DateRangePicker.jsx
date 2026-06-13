"use client";

import React, { useState, useEffect } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { format } from "date-fns";
import { ar, enUS, fr } from "date-fns/locale";
import { Calendar, X } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "../../../utils/cn";
import "react-datepicker/dist/react-datepicker.css";
import "@/src/styles/calendar.css";

// Register locales for the date picker
registerLocale("ar", ar);
registerLocale("en", enUS);
registerLocale("fr", fr);

/**
 * Shared Date Range Picker component styled for "Gilded Curator"
 */
export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  placeholder = "Select Date Range",
  className
}) {
  const locale = useLocale();
  const [tempRange, setTempRange] = useState([
    startDate ? new Date(startDate) : null,
    endDate ? new Date(endDate) : null
  ]);

  // Sync temp range with props when parent clears or changes (e.g. from clear button)
  useEffect(() => {
    setTempRange([
      startDate ? new Date(startDate) : null,
      endDate ? new Date(endDate) : null
    ]);
  }, [startDate, endDate]);

  return (
    <div className={cn(
      "flex items-center gap-3 bg-surface-container-high px-4 py-1.5 rounded-full border border-outline-variant/10 shadow-sm group relative",
      className
    )}>
      {/* <Calendar size={14} className="text-primary/60 group-hover:text-primary transition-colors flex-shrink-0" /> */}
      <div className="flex items-center min-w-0 flex-1 relative">
        <DatePicker
          locale={locale}
          selectsRange={true}
          startDate={tempRange[0]}
          endDate={tempRange[1]}
          onChange={(update) => {
            setTempRange(update);
            const [start, end] = update;
            // Only update parent if both are selected or both are cleared
            if ((start && end) || (!start && !end)) {
              onChange('start', start ? format(start, 'yyyy-MM-dd') : null);
              onChange('end', end ? format(end, 'yyyy-MM-dd') : null);
            }
          }}
          isClearable={true}
          placeholderText={placeholder}
          className="datepicker-input-trigger !w-[140px] appearance-none focus:outline-none"
          dateFormat="MMM dd"
          portalId="datepicker-portal"
          autoComplete="off"
        />
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Calendar as CalendarIcon, MapPin, Clock, ArrowRight, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { format } from "date-fns";
import AvailabilityCalendar from "@/src/modules/explore/components/AvailabilityCalendar";
import { Button } from "@/src/components/shared/ui/Button";
import { Link } from "@/src/i18n/navigation";

// Reusable modal for scheduling a single stop
function ScheduleModal({ isOpen, onClose, landmark, date, time, onUpdate }) {
  const t = useTranslations("Itineraries.Detail");
  const [selectedDate, setSelectedDate] = useState(date);
  const [selectedTime, setSelectedTime] = useState(time);

  if (!isOpen) return null;

  const handleApply = () => {
    onUpdate({ date: selectedDate, time: selectedTime });
    onClose();
  };

  const times = [
    "09:00", "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00", "16:00"
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-4xl bg-background border border-outline-variant/20 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/10">
          <Typography.Headline level={3} className="text-xl font-bold flex items-center gap-2">
            <CalendarIcon size={20} className="text-primary" />
            Schedule <span className="text-on-surface-variant font-medium">{landmark.name}</span>
          </Typography.Headline>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant">
            <ArrowRight size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <AvailabilityCalendar
              landmarkId={landmark._id}
              selectedDate={selectedDate ? { date: selectedDate.split("T")[0], remaining: "-" } : null}
              onSelectDate={(data) => setSelectedDate(data.date)}
            />
          </div>

          <div className="flex-1 lg:max-w-xs flex flex-col gap-4">
            <Typography.Body className="font-bold text-sm uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
              <Clock size={16} /> Select Time
            </Typography.Body>

            <div className="grid grid-cols-2 gap-3">
              {times.map((timeStr) => {
                const hour = parseInt(timeStr.split(":")[0]);
                const ampm = hour >= 12 ? "PM" : "AM";
                const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
                const displayTime = `${ampm} ${String(displayHour).padStart(2, "0")}:00`;

                return (
                  <button
                    key={timeStr}
                    onClick={() => setSelectedTime(timeStr)}
                    className={`py-3 px-4 rounded-xl font-mono text-xs font-bold transition-all border ${selectedTime === timeStr
                        ? "bg-primary text-on-primary border-primary shadow-lg shadow-primary/20 scale-[1.02]"
                        : "bg-surface-container border-outline-variant/20 text-on-surface hover:border-primary/40 hover:bg-primary/5"
                      }`}
                  >
                    {displayTime}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-outline-variant/10 bg-surface-container-low flex justify-end">
          <Button onClick={handleApply} disabled={!selectedDate || !selectedTime} className="px-8">
            Apply Schedule
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ItineraryStopsList({
  items = [],
  isOwnerDraft = false,
  onUpdateItem,
  onMoveItem,
  onRemoveItem
}) {
  const t = useTranslations("Itineraries.Detail");
  const tCities = useTranslations("Cities");
  const [schedulingIndex, setSchedulingIndex] = useState(null);

  if (!items || items.length === 0) {
    return (
      <div className="py-12 text-center bg-surface-container border border-outline-variant/20 rounded-3xl border-dashed flex flex-col items-center gap-4">
        <Typography.Body className="text-on-surface-variant">
          {t("no_stops", { defaultValue: "No stops added to this itinerary yet." })}
        </Typography.Body>
        {isOwnerDraft && (
          <Link href="/explore">
            <Button variant="outline" className="gap-2 border-primary/30 hover:border-primary/60 text-primary bg-primary/5 hover:bg-primary/10 rounded-full px-6 py-2 shadow-sm mt-2">
              <MapPin size={16} />
              {t("add_landmark", { defaultValue: "Add More Landmarks" })}
            </Button>
          </Link>
        )}
      </div>
    );
  }

  const displayItems = [...items].sort((a, b) => a.visitOrder - b.visitOrder);

  return (
    <div className="space-y-8">
      {displayItems.map((item, index) => {
        const landmark = item.landmarkId;
        if (!landmark) return null;

        const isFirst = index === 0;
        const isLast = index === displayItems.length - 1;

        return (
          <div key={item._id || index} className="relative flex gap-6 group">
            {/* Timeline Column */}
            <div className="flex flex-col items-center shrink-0 w-8 pt-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 text-primary font-mono font-bold text-xs shadow-sm z-10">
                {index + 1}
              </div>
              {!isLast && (
                <div className="w-0.5 h-full bg-outline-variant/30 mt-2 rounded-full" />
              )}
            </div>

            {/* Content Column */}
            <div className="flex-1 pb-8 min-w-0">

              {/* Date & Time Header Row */}
              <div className="flex flex-wrap gap-4 items-center mb-4 text-xs font-mono uppercase tracking-widest text-on-surface-variant font-bold bg-surface-container-low px-4 py-2 rounded-xl inline-flex border border-outline-variant/20 shadow-sm transition-all group-hover:border-primary/20">

                {/* Time Chip (Interactive if Owner) */}
                <button
                  onClick={() => isOwnerDraft && setSchedulingIndex(index)}
                  disabled={!isOwnerDraft}
                  className={`flex items-center gap-3 ${isOwnerDraft ? "hover:text-primary transition-colors cursor-pointer" : ""}`}
                >
                  <div className="flex items-center gap-1.5">
                    <CalendarIcon size={14} className={isOwnerDraft ? "text-primary" : ""} />
                    {item.date ? format(new Date(item.date), "dd MMM yyyy") : "No Date"}
                  </div>
                  {item.time && (
                    <div className="flex items-center gap-1.5 border-l border-outline-variant/30 pl-3">
                      <Clock size={14} className={isOwnerDraft ? "text-primary" : ""} />
                      {item.time}
                    </div>
                  )}
                  {isOwnerDraft && (
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-md ml-2 hidden sm:inline-block">
                      {t("change", { defaultValue: "Change" })}
                    </span>
                  )}
                </button>

              </div>

              {/* Landmark Card */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 bg-surface-container border border-outline-variant/20 rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">

                {/* Thumbnail */}
                <div className="w-full sm:w-48 h-48 sm:h-auto rounded-2xl overflow-hidden shrink-0">
                  <img
                    src={landmark.heroImageUrl || "/placeholder-egypt.jpg"}
                    alt={landmark.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 py-2 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <Typography.Headline level={3} className="text-xl sm:text-2xl font-bold truncate pr-4 text-on-surface">
                      {landmark.name}
                    </Typography.Headline>

                    {/* Owner Actions */}
                    {isOwnerDraft && (
                      <div className="flex gap-1 shrink-0 bg-surface-container-high rounded-full p-1 border border-outline-variant/20">
                        <button onClick={() => onMoveItem(index, -1)} disabled={isFirst} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant text-on-surface-variant disabled:opacity-30 transition-colors">
                          <ChevronUp size={16} />
                        </button>
                        <button onClick={() => onMoveItem(index, 1)} disabled={isLast} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant text-on-surface-variant disabled:opacity-30 transition-colors">
                          <ChevronDown size={16} />
                        </button>
                        <button onClick={() => onRemoveItem(index)} className="w-8 h-8 rounded-full flex items-center justify-center text-error hover:bg-error/10 hover:text-error transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  <Typography.Body className="text-on-surface-variant line-clamp-2 text-sm mb-4">
                    {landmark.shortDescription}
                  </Typography.Body>

                  <div className="flex items-center gap-4 mt-auto">
                    {landmark.location?.city && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface-variant uppercase tracking-widest font-mono">
                        <MapPin size={14} className="text-primary" /> {tCities(landmark.location.city, { defaultValue: landmark.location.city })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Schedule Modal for this Stop */}
              {isOwnerDraft && (
                <ScheduleModal
                  isOpen={schedulingIndex === index}
                  onClose={() => setSchedulingIndex(null)}
                  landmark={landmark}
                  date={item.date}
                  time={item.time}
                  onUpdate={(data) => {
                    onUpdateItem(index, data);
                  }}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* Add More Stops Button */}
      {isOwnerDraft && (
        <div className="mt-8 pt-4 border-t border-outline-variant/10 flex justify-center">
          <Link href="/explore">
            <Button variant="outline" className="gap-2 border-primary/30 hover:border-primary/60 text-primary bg-primary/5 hover:bg-primary/10 rounded-full px-8 py-6 font-bold shadow-sm">
              <MapPin size={18} />
              {t("add_landmark", { defaultValue: "Add More Landmarks" })}
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

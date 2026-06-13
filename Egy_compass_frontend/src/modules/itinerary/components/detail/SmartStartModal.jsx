import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { X, Calendar, Clock, ArrowRight } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import AvailabilityCalendar from "@/src/modules/explore/components/AvailabilityCalendar";

export default function SmartStartModal({ isOpen, onClose, onConfirm, isLoading }) {
  const t = useTranslations("Itineraries.Detail");
  
  // Default to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(defaultDateStr);
  const [startTime, setStartTime] = useState("09:00");
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate || !startTime) return;
    onConfirm({ startDate, startTime });
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative z-10 w-full max-w-md bg-background border border-outline-variant/20 rounded-3xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/10 bg-surface-container-low rounded-t-3xl">
          <Typography.Headline level={3} className="text-xl font-bold flex items-center gap-2">
            <Calendar size={20} className="text-primary" />
            {t("smart_start_title", { defaultValue: "When does your trip start?" })}
          </Typography.Headline>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <Typography.Body className="text-on-surface-variant text-sm mb-6">
            {t("smart_start_desc", { defaultValue: "Pick a start date and time. We'll automatically schedule all your stops for you. You can easily tweak them later!" })}
          </Typography.Body>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="space-y-3 relative">
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
                <Calendar size={14} /> {t("start_date", { defaultValue: "Start Date" })}
              </label>
              
              <button
                type="button"
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                className="w-full flex items-center justify-between p-4 bg-surface-container border border-outline-variant/20 rounded-xl hover:border-primary/40 transition-colors"
              >
                <span className="font-bold text-lg text-on-surface">
                  {startDate}
                </span>
                <Calendar size={20} className="text-on-surface-variant" />
              </button>

              {isCalendarOpen && (
                <>
                  {/* Invisible backdrop to close calendar when clicking outside */}
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setIsCalendarOpen(false)}
                  />
                  <div className="absolute top-[100%] right-0 lg:left-0 lg:right-auto mt-2 z-50 w-[280px] sm:w-[300px] bg-background border border-outline-variant/20 rounded-2xl overflow-hidden shadow-xl animate-in fade-in slide-in-from-top-2">
                    <AvailabilityCalendar 
                      compact={true}
                      selectedDate={startDate ? { date: startDate } : null}
                      onSelectDate={(data) => {
                        setStartDate(data.date);
                        setIsCalendarOpen(false);
                      }}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
                <Clock size={14} /> {t("start_time", { defaultValue: "Preferred Start Time" })}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStartTime("09:00")}
                  className={`py-3 px-4 rounded-xl font-bold transition-all border ${
                    startTime === "09:00"
                      ? "bg-primary text-on-primary border-primary shadow-md scale-[1.02]"
                      : "bg-surface-container border-outline-variant/20 text-on-surface hover:border-primary/40"
                  }`}
                >
                  {t("morning", { defaultValue: "Morning (9:00 AM)" })}
                </button>
                <button
                  type="button"
                  onClick={() => setStartTime("13:00")}
                  className={`py-3 px-4 rounded-xl font-bold transition-all border ${
                    startTime === "13:00"
                      ? "bg-primary text-on-primary border-primary shadow-md scale-[1.02]"
                      : "bg-surface-container border-outline-variant/20 text-on-surface hover:border-primary/40"
                  }`}
                >
                  {t("afternoon", { defaultValue: "Afternoon (1:00 PM)" })}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant/10 mt-6">
              <Button type="submit" isLoading={isLoading} className="w-full h-14 text-base">
                {t("confirm_and_book", { defaultValue: "Confirm & Book" })} <ArrowRight size={18} className="ml-2" />
              </Button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

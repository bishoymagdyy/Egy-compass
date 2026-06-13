import React from "react";
import { Star, Clock } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";

export default function GuideProfileStats({ guide, t }) {
  const rating = guide.rating ? Number(guide.rating).toFixed(1) : null;

  return (
    <div className="relative z-10">
      <div className="sticky top-28 flex flex-col gap-6">
        <div className="p-6 rounded-3xl bg-surface-container border border-outline-variant/20 shadow-xl shadow-black/5">
          {/* Hourly Rate */}
          <div className="flex flex-col items-center justify-center pb-6 border-b border-outline-variant/20">
            <span className="text-[10px] uppercase tracking-widest font-mono text-on-surface-variant font-bold mb-2">
              {t("hourly_rate", { defaultValue: "Hourly Rate" })}
            </span>
            <div className="flex items-end gap-2 text-on-surface">
              <span className="text-4xl font-black">{guide.hourlyRate?.toLocaleString() || "29"}</span>
              <span className="text-sm font-body mb-1">{t("egp_hr", { defaultValue: "EGP/hr" })}</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 py-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex items-center gap-1 text-primary mb-1">
                <Star size={14} className="fill-primary" />
                <span className="uppercase font-mono text-[10px] tracking-widest font-bold">
                  {t("rating", { defaultValue: "Rating" })}
                </span>
              </div>
              <span className="text-2xl font-black text-on-surface">{rating || t("new", { defaultValue: "New" })}</span>
              {guide.reviewCount > 0 && <span className="text-xs text-on-surface-variant font-mono">({guide.reviewCount})</span>}
            </div>
            
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex items-center gap-1 text-primary mb-1">
                <Clock size={14} />
                <span className="uppercase font-mono text-[10px] tracking-widest font-bold">
                  {t("shift", { defaultValue: "Shift" })}
                </span>
              </div>
              <span className="text-2xl font-black text-on-surface">{guide.shiftStart || "09:00"}</span>
              <span className="text-xs text-on-surface-variant font-mono">
                {t("to", { defaultValue: "To" })} {guide.shiftEnd || "17:00"}
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

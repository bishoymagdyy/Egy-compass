import React from "react";
import { User, ShieldCheck } from "lucide-react";

export function GuideInfo({ booking, t }) {
  return (
    <div className="flex items-start gap-5">
      {booking.guideId ? (
        <>
          <div className="relative shrink-0">
            <img 
              src={booking.guideId.avatar || "/images/placeholder-avatar.png"} 
              alt={booking.guideId.name}
              className="w-16 h-16 rounded-full object-cover shadow-sm border border-outline-variant/30"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div className="absolute -bottom-1 -right-1 bg-surface border border-outline-variant/30 rounded-full p-1 text-primary shadow-sm">
              <ShieldCheck size={14} />
            </div>
          </div>
          <div className="flex-1 pt-1">
            <p className="text-xs uppercase tracking-widest text-on-surface/50 font-bold mb-1">
              {t("assigned_guide", { defaultValue: "Assigned Guide" })}
            </p>
            <p className="font-bold text-on-surface text-xl">{booking.guideId.name}</p>
            <p className="text-sm text-on-surface/70 mt-1">
              ★ {booking.guideId.rating || "New"} • Verified Guide
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="w-16 h-16 shrink-0 rounded-full bg-surface-container flex items-center justify-center text-on-surface/40 border border-outline-variant/30">
            <User size={28} />
          </div>
          <div className="flex-1 pt-1">
            <p className="text-xs uppercase tracking-widest text-on-surface/50 font-bold mb-1">
              {t("guide", { defaultValue: "Tour Guide" })}
            </p>
            <p className="font-bold text-on-surface text-xl mb-1">
              {booking.requestGuide ? t("finding_guide", { defaultValue: "Finding a Guide..." }) : t("self_guided", { defaultValue: "Self-Guided Tour" })}
            </p>
            <p className="text-sm text-on-surface/70">
              {booking.requestGuide ? t("finding_guide_desc", { defaultValue: "We are matching you with our best guides." }) : t("self_guided_desc", { defaultValue: "Explore at your own pace." })}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

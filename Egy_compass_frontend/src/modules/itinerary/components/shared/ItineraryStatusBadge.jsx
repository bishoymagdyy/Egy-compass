import React from "react";
import { Badge } from "@/src/components/shared/ui/Badge";
import { useTranslations } from "next-intl";

export default function ItineraryStatusBadge({ status, className }) {
  const t = useTranslations("Itineraries.status");

  // Map backend status enum to translation keys and visual variants
  const statusConfig = {
    Draft: { label: t("draft", { defaultValue: "Draft" }), dotClass: "bg-slate-400 shadow-[0_0_8px_rgba(148,163,184,0.8)]" },
    Confirmed: { label: t("confirmed", { defaultValue: "Confirmed" }), dotClass: "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" },
    Completed: { label: t("completed", { defaultValue: "Completed" }), dotClass: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" },
    Cancelled: { label: t("cancelled", { defaultValue: "Cancelled" }), dotClass: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]" },
  };

  const config = statusConfig[status] || statusConfig.Draft;

  return (
    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono uppercase font-bold text-xs bg-surface-container-highest/60 dark:bg-black/40 backdrop-blur-md border border-outline-variant/30 text-on-surface dark:text-white transition-all shadow-md ${className}`}>
      <span className={`w-2 h-2 rounded-full ${config.dotClass}`} />
      {config.label}
    </div>
  );
}

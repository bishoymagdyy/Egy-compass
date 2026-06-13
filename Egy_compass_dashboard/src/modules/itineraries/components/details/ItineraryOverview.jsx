import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Info, Hash } from "lucide-react";
import { useAuthStore } from "@/src/stores/authStore";

export function ItineraryOverview({ itinerary }) {
  const t = useTranslations("Itineraries");
  const tTags = useTranslations("Tags");
  const { user } = useAuthStore();

  const tags = itinerary.tags || [];

  return (
    <div className="space-y-8 h-full">
      <div className="bg-surface-container-low rounded-2xl p-6 md:p-8 border-l-4 border-primary shadow-xl shadow-black/20">
        <h3 className="font-label text-[10px] uppercase tracking-[0.3em] text-primary/60 mb-6 flex items-center gap-2">
          <Info className="w-3.5 h-3.5" />
          {t("details.overview")}
        </h3>
        
        <Typography.Body className="text-lg leading-relaxed font-serif text-on-surface/90 italic">
          {itinerary.description || "The archives are silent on this particular journey's details."}
        </Typography.Body>

        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
             {tags.map(tag => (
               <Badge key={tag} className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] uppercase tracking-widest px-3">
                 <Hash className="w-2.5 h-2.5 mr-1 opacity-50" />
                 {tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag}
               </Badge>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

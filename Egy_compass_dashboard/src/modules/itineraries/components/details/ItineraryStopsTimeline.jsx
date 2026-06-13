import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Clock, MapPin, Info } from "lucide-react";
import { Link } from "@/src/i18n/navigation";

export function ItineraryStopsTimeline({ items = [] }) {
  const t = useTranslations("Itineraries");

  if (!items || items.length === 0) {
    return (
      <div className="p-8 text-center opacity-40 border-2 border-dashed border-outline-variant/20 rounded-2xl font-serif italic text-lg">
        {t("details.no_stops", { defaultValue: "No Stops Defined in this Itinerary." })}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <Typography.Headline level={3} className="text-2xl font-serif italic text-primary">
          {t("details.stops")}
        </Typography.Headline>
        <div className="h-px grow bg-outline-variant/10" />
      </div>

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/40 before:via-outline-variant/20 before:to-transparent">
        {items.map((item, index) => (
          <div key={item._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${index * 100}ms` }}>
            {/* Dot decoration */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-primary/30 bg-background text-primary shadow-xl z-10 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 font-serif italic text-sm">
              {item.visitOrder}
            </div>

            {/* Content Card */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-outline-variant/10 bg-surface-container-low/60 backdrop-blur-sm shadow-sm hover:border-primary/20 transition-colors">
              <div className="flex items-start gap-4">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-outline-variant/10 shrink-0 bg-surface-container-high">
                  <img
                    src={item.landmarkId?.heroImageUrl || "/placeholder-landmark.jpg"}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    alt={item.landmarkId?.name}
                  />
                </div>

                <div className="grow space-y-1">
                  <Link 
                    href={`/landmarks/${item.landmarkId?._id}`}
                    className="block group/link"
                  >
                    <h4 className="text-base font-serif font-bold text-on-surface group-hover/link:text-primary transition-colors italic">
                      {item.landmarkId?.name || "Unknown Artifact"}
                    </h4>
                  </Link>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono uppercase tracking-widest opacity-60">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-primary" />
                      {item.durationMinutes} MIN
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-primary" />
                      {item.landmarkId?.location?.city || "Giza"}
                    </span>
                  </div>
                </div>
              </div>

              {item.specialRequests && (
                <div className="mt-4 p-3 rounded-lg bg-surface-container-high/40 border-l-2 border-primary/30">
                  <p className="text-[11px] leading-relaxed italic opacity-80 font-serif">
                    "{item.specialRequests}"
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

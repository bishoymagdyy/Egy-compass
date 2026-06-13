"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { 
  useAdminItinerary, 
  useToggleItineraryFeatured, 
  useDeleteItinerary 
} from "@/src/modules/itineraries/hooks/useItineraries";
import { ItineraryDetailsHeader } from "@/src/modules/itineraries/components/details/ItineraryDetailsHeader";
import { ItineraryOverview } from "@/src/modules/itineraries/components/details/ItineraryOverview";
import { ItineraryStopsTimeline } from "@/src/modules/itineraries/components/details/ItineraryStopsTimeline";
import { ItineraryMetaSidebar } from "@/src/modules/itineraries/components/details/ItineraryMetaSidebar";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Link } from "@/src/i18n/navigation";

export default function ItineraryDetailPage() {
  const t = useTranslations("Itineraries");
  const { id } = useParams();
  const router = useRouter();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Data Hooks
  const { data: itinerary, isLoading, isError } = useAdminItinerary(id);
  const { mutate: toggleFeatured, isPending: isToggling } = useToggleItineraryFeatured();
  const { mutate: deleteItinerary, isPending: isDeleting } = useDeleteItinerary();

  if (isLoading) return <DetailLoadingSkeleton />;
  if (isError || !itinerary) return <DetailErrorState />;

  const handleDelete = () => {
    deleteItinerary(id, {
      onSuccess: () => {
        router.push("/itineraries");
      }
    });
  };

  return (
    <main className="grow flex flex-col space-y-12 pb-24">
      {/* Immersive Header */}
      <ItineraryDetailsHeader itinerary={itinerary} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-7xl mx-auto w-full px-4 md:px-8 items-start">
        {/* Left Column: Narrative & Timeline */}
        <div className="lg:col-span-8 space-y-16">
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <ItineraryOverview itinerary={itinerary} />
          </section>

          <section className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
            <ItineraryStopsTimeline items={itinerary.items} />
          </section>
        </div>

        {/* Right Column: Meta & Actions */}
        <aside className="lg:col-span-4 sticky top-24 space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
          <ItineraryMetaSidebar 
            itinerary={itinerary} 
            onToggleFeatured={() => toggleFeatured(id)}
            onDelete={() => setShowDeleteConfirm(true)}
            isToggling={isToggling}
            isDeleting={isDeleting}
          />

          {/* Environmental Decoration */}
          <div className="p-6 rounded-2xl border border-outline-variant/5 bg-surface-container-low/30 backdrop-blur-sm opacity-40">
             <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-8 bg-primary/40" />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em]">{t("details.meta_integrity", { defaultValue: "Registry Integrity" })}</span>
             </div>
             <p className="text-[10px] leading-relaxed font-serif italic">
               "{t("details.registry_notice", { defaultValue: "All itinerary templates are subject to historical audit. Changes reflect in the public discovery feed after validation." })}"
             </p>
          </div>
        </aside>
      </div>

      {/* Modals */}
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={t("delete.title")}
        description={t("delete.message")}
        confirmLabel={t("delete.confirm")}
        cancelLabel={t("delete.cancel")}
        variant="danger"
        isLoading={isDeleting}
      />
    </main>
  );
}

function DetailLoadingSkeleton() {
  return (
    <div className="space-y-12 animate-pulse">
      <div className="h-[450px] -mt-8 -mx-8 bg-surface-container shadow-inner" />
      <div className="max-w-7xl mx-auto w-full px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
           <div className="h-64 bg-surface-container rounded-2xl" />
           <div className="h-96 bg-surface-container rounded-2xl" />
        </div>
        <div className="lg:col-span-4 space-y-8">
           <div className="h-80 bg-surface-container rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function DetailErrorState() {
  const t = useTranslations("Itineraries");
  return (
    <div className="grow flex flex-col items-center justify-center p-20 text-center opacity-40">
      <Typography.Body>{t("details.error_relic_search_failed", { defaultValue: "Itinerary not found in the archives." })}</Typography.Body>
      <Link href="/itineraries">
        <Button variant="link" className="text-primary mt-2">
          {t("details.return_archives", { defaultValue: "Return to Itineraries" })}
        </Button>
      </Link>
    </div>
  );
}

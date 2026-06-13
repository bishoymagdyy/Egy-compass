"use client";

import React, { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useLandmarks } from "@/src/modules/landmarks/hooks/useLandmarks";
import { 
  useAdminItinerary, 
  useUpdateItinerary 
} from "@/src/modules/itineraries/hooks/useItineraries";
import { ItineraryForm } from "@/src/modules/itineraries/components/form/ItineraryForm";

export default function EditItineraryPage() {
  const t = useTranslations("Itineraries");
  const router = useRouter();
  const { id } = useParams();

  // Data Fetching
  const { data: itinerary, isLoading: isItineraryLoading, isError } = useAdminItinerary(id);
  const { data: landmarkData, isLoading: isLandmarksLoading } = useLandmarks({
    page: 1,
    limit: 100,
    sort: "name",
    order: "asc",
  });

  const { mutate: updateItinerary, isPending: isUpdating } = useUpdateItinerary({
    onSuccess: () => router.push(`/itineraries/${id}`),
  });

  // Prepare form-friendly values
  const defaultValues = useMemo(() => {
    if (!itinerary) return null;

    return {
      ...itinerary,
      // Map populated items back to IDs for the select inputs
      items: itinerary.items?.map(item => ({
        ...item,
        landmarkId: item.landmarkId?._id || item.landmarkId,
      })),
      // Schema preprocessing handles string -> array but if we have array we can convert to comma string for better UX in textarea/input
      tags: itinerary.tags?.join(", ") || "",
      highlights: itinerary.highlights?.join(", ") || "",
    };
  }, [itinerary]);

  const isLoading = isItineraryLoading || isLandmarksLoading;
  const landmarks = landmarkData?.results || [];

  // Redirect if not a Draft itinerary
  if (!isLoading && itinerary && itinerary.status !== "Draft") {
    router.push(`/itineraries/${id}`);
    return null;
  }

  if (isLoading) {
    return (
      <div className="grow flex flex-col items-center justify-center p-20 gap-4 opacity-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <Typography.Body className="uppercase tracking-[0.2em] text-[11px] font-mono">
          Recuperating Registry Data...
        </Typography.Body>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="grow flex flex-col items-center justify-center p-20 text-center opacity-40">
        <Typography.Body>{t("details.error_relic_search_failed", { defaultValue: "Itinerary not found." })}</Typography.Body>
        <Button variant="link" className="text-primary mt-2" onClick={() => router.push("/itineraries")}>
          {t("details.return_archives", { defaultValue: "Return to Itineraries" })}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8 h-full max-w-[1200px] mx-auto w-full pb-20">
      <header className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="h-9 self-start px-2"
          onClick={() => router.push(`/itineraries/${id}`)}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          {t("details.actions.back_to_details", { defaultValue: "Back to Details" })}
        </Button>

        <div>
          <Typography.Headline level={2} className="text-3xl md:text-4xl text-primary italic font-serif">
            {t("form.edit_title", { defaultValue: "Refine Itinerary Record" })}
          </Typography.Headline>
          <Typography.HeaderMono className="text-[10px] text-on-surface/40 uppercase tracking-[0.2em] mt-1">
            Registry ID: {id.toUpperCase()}
          </Typography.HeaderMono>
        </div>
      </header>

      <ItineraryForm
        mode="edit"
        landmarks={landmarks}
        defaultValues={defaultValues}
        isSubmitting={isUpdating}
        onSubmit={(payload) => updateItinerary({ id, payload })}
      />
    </div>
  );
}

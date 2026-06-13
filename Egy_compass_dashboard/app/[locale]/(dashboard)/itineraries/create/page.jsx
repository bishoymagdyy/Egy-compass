"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/src/i18n/navigation";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useLandmarks } from "@/src/modules/landmarks/hooks/useLandmarks";
import { useApprovedGuides } from "@/src/modules/guides/hooks/useGuides";
import { ItineraryForm } from "@/src/modules/itineraries/components/form/ItineraryForm";
import { useCreateItinerary } from "@/src/modules/itineraries/hooks/useItineraries";

export default function CreateItineraryPage() {
  const t = useTranslations("Itineraries");
  const router = useRouter();

  const { data: landmarkData } = useLandmarks({
    page: 1,
    limit: 100,
    sort: "name",
    order: "asc",
  });
  const landmarks = landmarkData?.results || [];

  const { data: guideData } = useApprovedGuides({
    page: 1,
    limit: 200,
  });
  const guides = guideData?.results || [];

  const { mutate: createItinerary, isPending } = useCreateItinerary();

  return (
    <div className="flex flex-col gap-6 md:gap-8 h-full max-w-[1200px] mx-auto w-full">
      <header className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="h-9 self-start px-2"
          onClick={() => router.push("/itineraries")}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          {t("create.back", { defaultValue: "Back to itineraries" })}
        </Button>

        <div>
          <Typography.Headline level={2} className="text-3xl md:text-4xl text-primary">
            {t("create.title", { defaultValue: "Create Itinerary" })}
          </Typography.Headline>
          <Typography.Body className="text-sm md:text-base text-on-surface/65 mt-2">
            {t("create.subtitle", {
              defaultValue: "Build a featured itinerary template using existing landmarks.",
            })}
          </Typography.Body>
        </div>
      </header>

      <ItineraryForm
        mode="create"
        landmarks={landmarks}
        guides={guides}
        isSubmitting={isPending}
        onSubmit={(payload, resetForm) => {
          createItinerary(payload, {
            onSuccess: () => {
              if (resetForm) resetForm();
              router.push("/itineraries");
              router.refresh();
            }
          });
        }}
      />
    </div>
  );
}

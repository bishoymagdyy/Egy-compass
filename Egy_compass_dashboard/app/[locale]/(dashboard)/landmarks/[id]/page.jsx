"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
   Users,
   Calendar,
   Sparkles,
   Compass,
   Star,
} from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import {
   useLandmark
} from "@/src/modules/landmarks/hooks/useLandmarks";

// Sub-components
import { LandmarkDetailsHeader } from "@/src/modules/landmarks/components/details/LandmarkDetailsHeader";
import { PanelButton } from "@/src/modules/landmarks/components/details/PanelButton";
import { OverviewPanel } from "@/src/modules/landmarks/components/details/OverviewPanel";
import { GuidesPanel } from "@/src/modules/landmarks/components/details/GuidesPanel";
import { AvailabilityPanel } from "@/src/modules/landmarks/components/details/AvailabilityPanel";
import { SimilarPanel } from "@/src/modules/landmarks/components/details/SimilarPanel";
import { LandmarkReviewsPanel } from "@/src/modules/landmarks/components/details/LandmarkReviewsPanel";

/**
 * Landmark Operations Dashboard
 * Deep-dive into guides, availability, and similar relics.
 */
export default function LandmarkDetailPage() {
   const t = useTranslations("Landmarks");
   const { id } = useParams();
   const { data: landmark, isLoading, isError } = useLandmark(id);
   const [activePanel, setActivePanel] = useState("overview");

   if (isLoading) return <DetailLoadingSkeleton />;
   if (isError || !landmark) return <DetailErrorState />;

   return (
      <main className="grow flex flex-col space-y-8 animate-in fade-in duration-700">
         {/* Dynamic Cover Header */}
         <LandmarkDetailsHeader
            landmark={landmark}
            onManageAccess={() => setActivePanel("guides")}
         />

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Navigation Panels */}
            <div className="lg:col-span-3 space-y-2">
               <PanelButton
                  icon={<Compass className="w-4 h-4" />}
                  label={t("details.operational_overview")}
                  active={activePanel === "overview"}
                  onClick={() => setActivePanel("overview")}
               />
               <PanelButton
                  icon={<Users className="w-4 h-4" />}
                  label={t("details.specialized_guides")}
                  active={activePanel === "guides"}
                  onClick={() => setActivePanel("guides")}
               />
               <PanelButton
                  icon={<Calendar className="w-4 h-4" />}
                  label={t("details.availability_index")}
                  active={activePanel === "availability"}
                  onClick={() => setActivePanel("availability")}
               />
               <PanelButton
                  icon={<Sparkles className="w-4 h-4" />}
                  label={t("details.similar_artifacts")}
                  active={activePanel === "similar"}
                  onClick={() => setActivePanel("similar")}
               />
               <PanelButton
                  icon={<Star className="w-4 h-4" />}
                  label={t("details.guest_testimonials", { fallback: "Guest Testimonials" })}
                  active={activePanel === "reviews"}
                  onClick={() => setActivePanel("reviews")}
               />
            </div>

            {/* Content Display */}
            <div className="lg:col-span-9 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
               {activePanel === "overview" && <OverviewPanel landmark={landmark} />}
               {activePanel === "guides" && <GuidesPanel landmarkId={id} />}
               {activePanel === "availability" && <AvailabilityPanel landmarkId={id} />}
               {activePanel === "similar" && <SimilarPanel landmarkId={id} />}
               {activePanel === "reviews" && <LandmarkReviewsPanel landmark={landmark} />}
            </div>
         </div>
      </main>
   );
}

function DetailLoadingSkeleton() {
   return (
      <div className="space-y-8 animate-pulse">
         <div className="h-80 -mt-8 -mx-8 bg-surface-container shadow-inner" />
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3 space-y-2">
               <div className="h-14 bg-surface-container rounded-2xl" />
               <div className="h-14 bg-surface-container rounded-2xl opacity-60" />
            </div>
            <div className="lg:col-span-9 space-y-8">
               <div className="h-64 bg-surface-container rounded-2xl shadow-sm" />
            </div>
         </div>
      </div>
   );
}

function DetailErrorState() {
   const t = useTranslations("Landmarks");
   return (
      <div className="grow flex flex-col items-center justify-center p-20 text-center opacity-40">
         <Typography.Body>{t("details.error_relic_search_failed")}</Typography.Body>
         <Link href="/landmarks">
            <Button variant="link" className="text-primary mt-2">{t("details.return_archives")}</Button>
         </Link>
      </div>
   );
}

"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import LandmarkCard from "@/src/components/shared/cards/LandmarkCard";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useSimilarLandmarks } from "../hooks/useLandmarks";
import { Typography } from "@/src/components/shared/ui/Typography";


/**
 * SimilarLandmarks — AI-powered "You May Also Like" horizontal carousel.
 */
export default function SimilarLandmarks({ landmarkId }) {
  const t = useTranslations("Explore.Detail");
  const { data: similar = [], isLoading } = useSimilarLandmarks(landmarkId, 3);

  if (!isLoading && similar.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Sparkles size={18} className="text-primary" />
        <Typography.Headline level={2} className=" text-2xl font-black text-on-surface">{t("similar")}</Typography.Headline>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="w-full aspect-[4/3] rounded-2xl" />
                <Skeleton className="h-4 w-3/4 rounded-lg" />
                <Skeleton className="h-3 w-1/2 rounded-lg" />
              </div>
            ))
          : similar.map((lm) => (
              <div key={lm._id}>
                <LandmarkCard landmark={lm} />
              </div>
            ))}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { PackageSearch } from "lucide-react";
import LandmarkCard from "@/src/components/shared/cards/LandmarkCard";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";


function CardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="w-full aspect-[4/3] rounded-2xl" />
      <Skeleton className="h-4 w-3/4 rounded-lg" />
      <Skeleton className="h-3 w-1/2 rounded-lg" />
    </div>
  );
}

/**
 * LandmarkGrid — Renders the card grid, skeleton states, empty states, and pagination.
 */
export default function LandmarkGrid({ data, isLoading, currentPage, onPageChange, onClearFilters, userPreferences = [] }) {
  const t = useTranslations("Explore.Browse");

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  if (!data?.results?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-28 gap-6 text-center">
        <div className="w-20 h-20 rounded-2xl bg-surface-container flex items-center justify-center">
          <PackageSearch size={36} className="text-on-surface-variant/40" />
        </div>
        <Typography.Body className=" text-lg text-on-surface-variant">{t("no_results")}</Typography.Body>
        <Button variant="outline" onClick={onClearFilters} className="h-10 px-6 text-sm rounded-xl">
          {t("clear_filters")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Result count */}
      <p className="font-mono text-xs uppercase tracking-widest text-on-surface-variant">
        {t("results_count", { count: data.pagination.total })}
      </p>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {data.results.map((landmark) => (
          <LandmarkCard key={landmark._id} landmark={landmark} userPreferences={userPreferences} />
        ))}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={data.pagination.totalPages}
        onPageChange={onPageChange}
        className="mt-4"
      />
    </div>
  );
}

"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { SearchX } from "lucide-react";
import GuideCard from "./GuideCard";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-6 bg-surface-container rounded-2xl border border-outline-variant/15">
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/4 rounded-lg" />
        </div>
      </div>
      <div className="space-y-2 mt-2">
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-5/6 rounded-lg" />
      </div>
      <div className="mt-4 pt-4 border-t border-outline-variant/10 flex justify-between items-center">
        <Skeleton className="h-3 w-20 rounded-lg" />
        <Skeleton className="h-6 w-16 rounded-lg" />
      </div>
    </div>
  );
}

export default function GuideGrid({ guides, pagination, isLoading, currentPage, onPageChange, onClearFilters }) {
  const t = useTranslations("Guides.Directory");

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  if (!guides?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-28 gap-6 text-center">
        <div className="w-20 h-20 rounded-2xl bg-surface-container flex items-center justify-center">
          <SearchX size={36} className="text-on-surface-variant/40" />
        </div>
        <Typography.Body className="text-lg text-on-surface-variant">
          {t("empty_title", { defaultValue: "No Guides Found" })}
        </Typography.Body>
        <Button variant="outline" onClick={onClearFilters} className="h-10 px-6 text-sm rounded-xl">
          {t("Filters.clear_filters", { defaultValue: "Clear Filters" })}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Result count (Mobile only) */}
      <p className="lg:hidden font-mono text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">
        {t("showing_results", { count: pagination?.totalResults || guides.length })}
      </p>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {guides.map((guide) => (
          <GuideCard key={guide._id} guide={guide} />
        ))}
      </div>

      {/* Pagination */}
      {pagination?.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.totalPages}
          onPageChange={onPageChange}
          className="mt-4"
        />
      )}
    </div>
  );
}

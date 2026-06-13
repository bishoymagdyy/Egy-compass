import React from "react";
import { useTranslations } from "next-intl";
import { Map, RefreshCcw } from "lucide-react";
import ItineraryCard from "@/src/components/shared/cards/ItineraryCard";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

export default function DiscoverGrid({ data, isLoading, currentPage, onPageChange, onClearFilters }) {
  const t = useTranslations("Itineraries.Discover");

  const results = data?.results || [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-6 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  if (!results.length) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-6 text-center h-full">
        <div className="w-24 h-24 mb-6 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant/20 shadow-sm">
          <Map size={40} className="text-primary/40" />
        </div>
        <Typography.Headline level={2} className="text-2xl font-serif italic text-on-surface mb-3">
          {t("empty_title", { defaultValue: "No Itineraries Found" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-sm mb-8">
          {t("empty_desc", { defaultValue: "Try adjusting your filters or search term to discover more journeys." })}
        </Typography.Body>
        <Button
          variant="outline"
          onClick={onClearFilters}
          className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest font-bold"
        >
          <RefreshCcw size={16} />
          {t("clear_filters", { defaultValue: "Clear Filters" })}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr">
        {results.map((itinerary, index) => (
          <div
            key={itinerary._id || index}
            className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <ItineraryCard itinerary={itinerary} />
          </div>
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-auto pt-8 border-t border-outline-variant/10 flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}

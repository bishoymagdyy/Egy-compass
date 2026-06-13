"use client";

import React, { useState } from "react";
import { useMyItineraries } from "../../hooks/useTourist";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Map, Plus } from "lucide-react";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import { Button } from "@/src/components/shared/ui/Button";
import ItineraryCard from "@/src/components/shared/cards/ItineraryCard";
import CreateItineraryModal from "@/src/modules/itinerary/components/manage/CreateItineraryModal";

export function ItinerariesTab({ t }) {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data, isLoading, isError } = useMyItineraries({ page, limit: 6 });
  const itineraries = data?.results || [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
        {[1, 2].map((i) => (
          <div key={i} className="h-48 bg-surface-container-low rounded-3xl border border-outline-variant/10" />
        ))}
      </div>
    );
  }

  if (isError || !itineraries) {
    return (
      <div className="bg-error/10 p-6 rounded-2xl text-error text-center">
        {t("error_loading_itineraries", { defaultValue: "Failed to load itineraries." })}
      </div>
    );
  }

  if (itineraries.length === 0) {
    return (
      <div className="bg-surface-container rounded-3xl p-12 text-center border border-outline-variant/10 shadow-sm flex flex-col items-center">
        <Map size={48} className="text-primary/30 mb-4" />
        <Typography.Headline level={3} className="text-on-surface mb-2 font-serif italic text-2xl">
          {t("no_itineraries_title", { defaultValue: "No Saved Itineraries" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface/60 max-w-md mx-auto mb-6">
          {t("no_itineraries_desc", { defaultValue: "You haven't built or saved any custom itineraries yet." })}
        </Typography.Body>
        <Button onClick={() => setIsCreateOpen(true)} className="uppercase tracking-widest text-xs">
          {t("create_itinerary", { defaultValue: "Build One Now" })}
        </Button>
        <CreateItineraryModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center mb-2">
        <Typography.Headline level={3} className="text-xl font-bold">
          {t("my_itineraries", { defaultValue: "My Itineraries" })}
        </Typography.Headline>
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="text-xs">
          <Plus size={16} className="mr-2" />
          {t("create_new", { defaultValue: "Create New" })}
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {itineraries.map((itinerary) => (
          <ItineraryCard key={itinerary._id} itinerary={itinerary} t={t} />
        ))}
      </div>
      
      {pagination && pagination.totalPages > 1 && (
        <Pagination 
          currentPage={pagination.page} 
          totalPages={pagination.totalPages} 
          onPageChange={setPage} 
        />
      )}

      <CreateItineraryModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
}

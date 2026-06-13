"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/src/i18n/navigation";
import { Plus, Loader2 } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import {
  useAdminItineraries,
  useDeleteItinerary,
  useToggleItineraryFeatured,
} from "@/src/modules/itineraries/hooks/useItineraries";
import { ItineraryFilterBar } from "@/src/modules/itineraries/components/list/ItineraryFilterBar";
import { ItineraryTable } from "@/src/modules/itineraries/components/list/ItineraryTable";

export default function ItinerariesPage() {
  const t = useTranslations("Itineraries");
  const router = useRouter();

  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: "",
    status: "",
    isFeatured: "",
    createdByRole: "",
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const apiFilters = useMemo(() => {
    const base = {
      page: filters.page,
      limit: filters.limit,
      status: filters.status || undefined,
      createdByRole: filters.createdByRole || undefined,
    };

    if (filters.isFeatured === "true") base.isFeatured = "true";
    if (filters.isFeatured === "false") base.isFeatured = "false";

    return base;
  }, [filters]);

  const { data, isLoading, isError, error } = useAdminItineraries(apiFilters);
  const { mutate: deleteItinerary, isPending: isDeleting } = useDeleteItinerary();
  const { mutate: toggleFeatured, isPending: isTogglingFeatured } = useToggleItineraryFeatured();

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const filteredResults = useMemo(() => {
    const rows = data?.results || [];
    const q = filters.search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((item) => item?.title?.toLowerCase().includes(q));
  }, [data?.results, filters.search]);

  const pagination = data?.pagination;

  return (
    <>
      <div className="flex flex-col gap-6 md:gap-8 h-full max-w-[1400px] mx-auto w-full min-w-0">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <Typography.Headline level={2} className="text-3xl md:text-5xl text-primary">
              {t("title", { defaultValue: "Itineraries" })}
            </Typography.Headline>
            <Typography.HeaderMono className="text-[11px] mt-2 text-on-surface/50 uppercase tracking-[0.15em]">
              {t("subtitle", { defaultValue: "Admin itinerary management and curation" })}
            </Typography.HeaderMono>
          </div>

          <Button size="sm" className="h-10 px-4 self-start md:self-auto" onClick={() => router.push("/itineraries/create")}>
            <Plus className="w-4 h-4 mr-2" />
            {t("actions.create", { defaultValue: "Create Itinerary" })}
          </Button>
        </header>

        <section className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-3 md:p-4">
          <ItineraryFilterBar filters={filters} onFilterChange={handleFilterChange} />
        </section>

        <section className="rounded-xl border border-outline-variant/15 bg-surface-container-low overflow-hidden min-h-[420px] flex flex-col">
          <div className="flex-grow">
            {isLoading ? (
              <div className="min-h-[420px] flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-9 h-9 animate-spin text-primary" />
                <p className="text-xs uppercase tracking-widest text-on-surface/50">
                  {t("loading", { defaultValue: "Loading itineraries..." })}
                </p>
              </div>
            ) : isError ? (
              <div className="min-h-[420px] flex items-center justify-center p-6 text-center text-error text-sm">
                {t("error", { defaultValue: "Unable to load itineraries" })}: {error?.message}
              </div>
            ) : (
              <ItineraryTable
                itineraries={filteredResults}
                onView={(id) => router.push(`/itineraries/${id}`)}
                onEdit={(id) => router.push(`/itineraries/${id}/edit`)}
                onDelete={(id) => setDeleteTarget(id)}
                onToggleFeatured={(id) => toggleFeatured(id)}
                isTogglingFeatured={isTogglingFeatured}
                isDeleting={isDeleting}
              />
            )}
          </div>
          {!isLoading && !isError && pagination?.totalPages > 1 && (
            <TablePaginationFooter
              pagination={pagination}
              onPageChange={handlePageChange}
              itemNameKey="table.itineraries"
              namespace="Itineraries"
            />
          )}
        </section>
      </div>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteItinerary(deleteTarget, {
            onSuccess: () => setDeleteTarget(null),
            onError: () => setDeleteTarget(null),
          });
        }}
        title={t("delete.title", { defaultValue: "Delete itinerary?" })}
        message={t("delete.message", { defaultValue: "This action cannot be undone." })}
        confirmText={t("delete.confirm", { defaultValue: "Delete" })}
        cancelText={t("delete.cancel", { defaultValue: "Cancel" })}
        variant="danger"
        isLoading={isDeleting}
      />
    </>
  );
}

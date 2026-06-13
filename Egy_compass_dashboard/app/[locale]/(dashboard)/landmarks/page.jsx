"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Plus,
  Search,
  Map as MapIcon,
  LayoutList,
  Filter,
  RefreshCw,
  Eye,
  Trophy
} from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Input } from "@/src/components/shared/ui/Input";
import { Select } from "@/src/components/shared/ui/Select";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import {
  useLandmarks,
  useToggleLandmarkStatus,
  useDeleteLandmark
} from "@/src/modules/landmarks/hooks/useLandmarks";
import { cn } from "@/src/utils/cn";

// Sub-components
import { LandmarkCard } from "@/src/modules/landmarks/components/list/LandmarkCard";
import { LandmarkTable } from "@/src/modules/landmarks/components/list/LandmarkTable";
import { EGYPT_CITIES } from "@/src/modules/landmarks/components/form/LocationSection";

/**
 * Landmarks Management Page
 * "The Curator's Archives"
 */
export default function LandmarksPage() {
  const t = useTranslations("Landmarks");
  const tc = useTranslations("Cities");

  // State for filters & pagination
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: "",
    city: "",
    showInactive: false,
    sort: "createdAt",
    order: "desc"
  });

  // Fetch Data
  const { data, isLoading, isError, refetch } = useLandmarks(filters);
  const landmarks = data?.results || [];
  const pagination = data?.pagination || {};
  const { mutate: toggleStatus } = useToggleLandmarkStatus();
  const { mutate: deleteLandmark } = useDeleteLandmark();

  // Handlers
  const handlePageChange = (page) => setFilters(prev => ({ ...prev, page }));
  const handleSearchChange = (e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }));
  const handleFilterChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value, page: 1 }));

  const handleDeleteClick = (id) => setDeleteDialog({ isOpen: true, id });
  const handleDeleteConfirm = () => {
    if (deleteDialog.id) {
      deleteLandmark(deleteDialog.id);
      setDeleteDialog({ isOpen: false, id: null });
    }
  };
  const handleDeleteCancel = () => setDeleteDialog({ isOpen: false, id: null });

  const totalPages = pagination?.totalPages || 1;
  const totalItems = pagination?.total || 0;

  return (
    <>
      <main className="grow flex flex-col space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Typography.Headline level={1} className="text-3xl font-serif italic text-primary mb-1">
              {t("title")}
            </Typography.Headline>
            <Typography.Body className="opacity-60 text-sm">
              {t("subtitle")}
            </Typography.Body>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex border border-outline-variant/10 rounded-xl overflow-hidden mr-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={cn(
                  "rounded-none px-3 h-9 cursor-pointer transition-all", 
                  viewMode === 'grid' 
                    ? "bg-primary/10 text-primary" 
                    : "opacity-40 hover:opacity-100 hover:bg-surface-variant/50 text-on-surface"
                )}
              >
                <LayoutList className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('list')}
                className={cn(
                  "rounded-none px-3 h-9 cursor-pointer transition-all", 
                  viewMode === 'list' 
                    ? "bg-primary/10 text-primary" 
                    : "opacity-40 hover:opacity-100 hover:bg-surface-variant/50 text-on-surface"
                )}
              >
                <Filter className="w-4 h-4 rotate-90" />
              </Button>
            </div>

            <Link href="/landmarks/map">
              <Button variant="outline" size="sm" className="hidden lg:flex border-primary/20 text-primary hover:bg-primary/10 hover:border-primary/50 transition-all cursor-pointer">
                <MapIcon className="w-4 h-4 mr-2" />
                {t("map_view")}
              </Button>
            </Link>
            <Link href="/landmarks/create">
              <Button variant="primary" size="sm" className="shadow-lg shadow-primary/20 cursor-pointer hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                {t("add_new")}
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <Card className="p-4 bg-surface-container-low border-outline-variant/10 shadow-sm overflow-visible relative z-20">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative w-full lg:max-w-md lg:grow group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/40 group-focus-within:text-primary transition-colors" />
              <Input
                placeholder={t("search_placeholder")}
                className="pl-10 bg-surface-container border-outline-variant/5 focus:border-primary/30 transition-all"
                value={filters.search}
                onChange={handleSearchChange}
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Select
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="bg-surface-container border-outline-variant/5 h-10 text-sm min-w-[140px] uppercase font-mono"
              >
                <option value="">{t("filter_city")}</option>
                {EGYPT_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {tc(city)}
                  </option>
                ))}
              </Select>

              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "h-10 w-10 shrink-0 transition-all",
                  filters.showInactive ? "bg-primary/10 border-primary/40 text-primary" : "border-outline-variant/10 text-on-surface/40"
                )}
                onClick={() => handleFilterChange('showInactive', !filters.showInactive)}
                title={filters.showInactive ? t("filter_hide") || "Showing Hidden" : t("filter_show") || "Show Hidden"}
              >
                <Eye className="w-4 h-4" />
              </Button>


            </div>

            <div className="ms-auto hidden xl:flex items-center gap-2 opacity-40 font-mono text-[10px] uppercase tracking-widest px-4 border-l border-outline-variant/10">
              <Trophy className="w-3 h-3 text-primary" />
              {totalItems} {t("count_label") || "Landmarks"}
            </div>
          </div>
        </Card>

        {/* Data Section */}
        <div className="grow">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {[...Array(filters.limit)].map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center p-20 text-center opacity-40">
              <Typography.Body>{t("error_fetch") || "Historical record retrieval failed."}</Typography.Body>
              <Button variant="link" onClick={() => refetch()} className="text-primary mt-2">
                {t("try_again") || "Try Again"}
              </Button>
            </div>
          ) : landmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 text-center bg-surface-container-low rounded-3xl border border-dashed border-outline-variant/20">
              <Typography.Body className="opacity-40 italic">{t("table.no_landmarks")}</Typography.Body>
            </div>
          ) : (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {landmarks.map((landmark) => (
                  <LandmarkCard
                    key={landmark._id}
                    landmark={landmark}
                    onToggle={() => toggleStatus(landmark._id)}
                    onDelete={() => handleDeleteClick(landmark._id)}
                  />
                ))}
              </div>
            ) : (
              <LandmarkTable
                landmarks={landmarks}
                onToggle={toggleStatus}
                onDelete={handleDeleteClick}
              />
            )
          )}
        </div>

        {/* Footer / Pagination */}
        {!isLoading && !isError && totalPages > 1 && (
          <div className="py-8 flex justify-center w-full">
            <TablePaginationFooter
              pagination={pagination}
              onPageChange={handlePageChange}
              itemNameKey="table.landmarks"
              namespace="Landmarks"
            />
          </div>
        )}
      </main>

      <ConfirmationDialog
        isOpen={deleteDialog.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title={t("delete_confirm_title")}
        message={t("delete_confirm_message")}
        confirmText={t("actions.delete")}
        cancelText={t("actions.cancel")}
        variant="danger"
      />
    </>
  );
}

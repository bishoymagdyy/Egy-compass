"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Select } from "@/src/components/shared/ui/Select";

export function ItineraryFilterBar({ filters, onFilterChange }) {
  const t = useTranslations("Itineraries");

  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-3 md:gap-4 w-full">
      <div className="relative w-full lg:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/40" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onFilterChange("search", e.target.value)}
          placeholder={t("filters.search", { defaultValue: "Search by title..." })}
          className="w-full h-10 rounded-lg bg-surface-container border border-outline-variant/15 pl-10 pr-3 text-sm text-on-surface placeholder:text-on-surface/40 focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 w-full lg:w-auto lg:flex lg:flex-wrap lg:items-center">
        <Select
          value={filters.status}
          onChange={(e) => onFilterChange("status", e.target.value)}
          className="h-10 min-w-0 lg:min-w-[150px]"
        >
          <option value="">{t("status.all", { defaultValue: "All Statuses" })}</option>
          <option value="Draft">{t("status.draft", { defaultValue: "Draft" })}</option>
          <option value="Confirmed">{t("status.confirmed", { defaultValue: "Confirmed" })}</option>
          <option value="Completed">{t("status.completed", { defaultValue: "Completed" })}</option>
          <option value="Cancelled">{t("status.cancelled", { defaultValue: "Cancelled" })}</option>
        </Select>

        <Select
          value={filters.createdByRole}
          onChange={(e) => onFilterChange("createdByRole", e.target.value)}
          className="h-10 min-w-0 lg:min-w-[150px]"
        >
          <option value="">{t("filters.creatorAll", { defaultValue: "All Creators" })}</option>
          <option value="Admin">{t("filters.creatorAdmin", { defaultValue: "Admin" })}</option>
          <option value="Tourist">{t("filters.creatorTourist", { defaultValue: "Tourist" })}</option>
        </Select>

        <Select
          value={filters.isFeatured}
          onChange={(e) => onFilterChange("isFeatured", e.target.value)}
          className="h-10 min-w-0 lg:min-w-[150px]"
        >
          <option value="">{t("filters.featuredAll", { defaultValue: "All Visibility" })}</option>
          <option value="true">{t("filters.featuredOnly", { defaultValue: "Featured" })}</option>
          <option value="false">{t("filters.notFeatured", { defaultValue: "Not Featured" })}</option>
        </Select>
      </div>
    </div>
  );
}

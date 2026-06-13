import React from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Select } from "@/src/components/shared/ui/Select";
import { DateRangePicker } from "@/src/components/shared/ui/DateRangePicker";

/**
 * Filter Bar for Booking Ledger
 */
export function BookingFilterBar({ filters, onFilterChange, onDateChange }) {
  const t = useTranslations("Bookings.ledger");

  const statusOptions = [
    { value: "", label: t("status.All", { defaultValue: "All Statuses" }) },
    { value: "Pending", label: t("status.Pending", { defaultValue: "Pending" }) },
    { value: "Confirmed", label: t("status.Confirmed", { defaultValue: "Confirmed" }) },
    { value: "Completed", label: t("status.Completed", { defaultValue: "Completed" }) },
    { value: "Cancelled", label: t("status.Cancelled", { defaultValue: "Cancelled" }) },
  ];

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
      {/* Search Input */}
      <div className="relative w-full md:w-80 group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface/40 group-focus-within:text-primary transition-colors" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onFilterChange('search', e.target.value)}
          placeholder={t("search_placeholder", { defaultValue: "Search by ID or customer..." })}
          className="w-full bg-surface-container-high border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary transition-all text-on-surface placeholder:text-on-surface/40 h-10"
        />
      </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <DateRangePicker 
            startDate={filters.startDate}
            endDate={filters.endDate}
            onChange={onDateChange}
            className="w-full md:w-auto h-10"
          />

          <Select 
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            className="w-full md:w-44 h-10"
          >
            <option value="">{t("status.All", { defaultValue: "All Statuses" })}</option>
            {statusOptions.slice(1).map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </Select>
        </div>
    </div>
  );
}

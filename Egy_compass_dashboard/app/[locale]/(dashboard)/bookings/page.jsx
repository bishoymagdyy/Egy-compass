"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { DashboardShell } from "@/src/components/layout/DashboardShell";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useBookings } from "@/src/modules/bookings/hooks/useBookings";
import { Loader2 } from "lucide-react";

import { BookingFilterBar } from "@/src/modules/bookings/components/list/BookingFilterBar";
import { BookingTable } from "@/src/modules/bookings/components/list/BookingTable";
import { Button } from "@/src/components/shared/ui/Button";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";

export default function BookingsPage() {
  const t = useTranslations("Bookings.ledger");
  const [filters, setFilters] = useState({ 
    page: 1, 
    limit: 10, 
    search: "", 
    status: "",
    startDate: null,
    endDate: null
  });
  
  const { data, isLoading, isError, error } = useBookings(filters);

  const handleFilterChange = (key, val) => {
    setFilters(prev => ({ ...prev, [key]: val, page: 1 }));
  };

  const handleDateChange = (type, val) => {
    setFilters(prev => ({ 
      ...prev, 
      [type === 'start' ? 'startDate' : 'endDate']: val,
      page: 1 
    }));
  };

  const setPage = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const pagination = data?.pagination;

  return (
    <div className="flex flex-col gap-6 md:gap-10 h-full max-w-[1400px] mx-auto w-full min-w-0">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-4 px-1">
        <div>
          <Typography.Headline level={2} className="text-3xl md:text-5xl font-serif text-primary">
            {t("title", { defaultValue: "Booking Ledger" })}
          </Typography.Headline>
          <Typography.HeaderMono className="text-xs text-on-surface/40 mt-2 uppercase tracking-[0.2em]">
            {t("subtitle", { defaultValue: "Live Repository: Archaeological Expeditions" })}
          </Typography.HeaderMono>
        </div>
      </header>

      {/* Content Area */}
      <section className="flex-1 min-h-[400px] w-full min-w-0 flex flex-col">
        <BookingFilterBar 
          filters={filters} 
          onFilterChange={handleFilterChange}
          onDateChange={handleDateChange}
          bookings={data?.results || []}
        />

        <div className="bg-surface-container-low rounded-xl border border-outline-variant/10 shadow-sm overflow-hidden relative flex flex-col min-h-[500px] w-full min-w-0">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-container-low/50 backdrop-blur-sm z-10 w-full">
              <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
              <Typography.Body className="font-mono text-xs uppercase tracking-widest text-primary/80">
                {t("loading_records", { defaultValue: "Deciphering Records..." })}
              </Typography.Body>
            </div>
          ) : isError ? (
            <div className="flex items-center justify-center flex-1 p-8 text-center w-full">
              <Typography.Body className="text-error font-mono text-sm uppercase tracking-widest">
                {t("error_loading", { defaultValue: "Error accessing the ledger." })}: {error?.message}
              </Typography.Body>
            </div>
          ) : (
            <>
              <div className="flex-1 w-full min-w-0 overflow-x-auto overflow-y-hidden">
                <BookingTable bookings={data?.results || []} />
              </div>
              
              {/* Pagination Footer */}
              <TablePaginationFooter 
                pagination={pagination} 
                onPageChange={setPage} 
                itemNameKey="table.bookings" 
                namespace="Bookings.ledger"
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}

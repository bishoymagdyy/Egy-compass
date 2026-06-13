"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@/src/components/shared/ui/Typography';
import { Badge } from '@/src/components/shared/ui/Badge';
import { Button } from '@/src/components/shared/ui/Button';
import { useGuideBookings } from '../../hooks/useGuides';
import { Calendar, Compass, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";

export function GuideBookings({ profileId }) {
  const t = useTranslations("Guides.profile");
  const [page, setPage] = useState(1);
  const { data: bookingsData, isLoading } = useGuideBookings(profileId, { page, limit: 10 });
  
  if (isLoading) {
    return (
      <div className="bg-surface-container-low rounded-2xl border border-outline-variant/10 p-12 flex flex-col items-center justify-center animate-pulse">
        <div className="w-8 h-8 border-2 border-tertiary/20 border-t-tertiary rounded-full animate-spin mb-4" />
        <Typography.Body className="font-mono text-[10px] uppercase tracking-widest text-on-surface/30">
          Decrypting Expedition Logs...
        </Typography.Body>
      </div>
    );
  }

  const bookings = bookingsData?.results || [];
  const pagination = bookingsData?.pagination || { total: 0, totalPages: 1 };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/10 shadow-sm overflow-hidden mt-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="p-4 sm:p-6 border-b border-outline-variant/10 bg-surface-container/30 flex items-center justify-between">
        <Typography.Headline level={4} className="text-on-surface flex items-center gap-3">
          <Compass className="w-5 h-5 text-tertiary" strokeWidth={1.5} />
          {t("expedition_history", { fallback: "Expedition History" })}
        </Typography.Headline>
        
        <Badge variant="neutral" className="bg-surface-container-highest/50 font-mono text-[10px]">
          {pagination.total} {t("trips_found", { fallback: "Trips Found" })}
        </Badge>
      </div>

      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-outline-variant/20 scrollbar-track-transparent">
        {bookings.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center opacity-40">
            <Calendar className="w-12 h-12 mb-4 text-on-surface/20" strokeWidth={1} />
            <Typography.Body className="font-mono text-xs uppercase tracking-widest">
              No archived expeditions found for this curator.
            </Typography.Body>
          </div>
        ) : (
          <>
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-outline-variant/10 text-[10px] uppercase font-mono tracking-widest text-on-surface/40 bg-surface-container/10">
                  <th className="px-4 sm:px-6 py-4 font-medium">{t("date", { fallback: "Date" })}</th>
                  <th className="px-4 sm:px-6 py-4 font-medium">{t("landmark", { fallback: "Landmark" })}</th>
                  <th className="px-4 sm:px-6 py-4 font-medium">{t("status", { fallback: "Status" })}</th>
                  <th className="px-4 sm:px-6 py-4 font-medium text-right">{t("earned", { fallback: "Earned" })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-surface-container-highest/20 transition-colors group">
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-on-surface whitespace-nowrap">{format(new Date(booking.date), 'MMM dd, yyyy')}</span>
                        <span className="text-[10px] font-mono text-on-surface/40 uppercase">{booking.time}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2 max-w-[200px]">
                        <MapPin className="w-3.5 h-3.5 text-tertiary/50 shrink-0" />
                        <span className="text-sm text-on-surface font-medium truncate" title={booking.landmarkId?.name}>
                          {booking.landmarkId?.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <Badge 
                        variant={
                          booking.status === 'Completed' ? 'success' : 
                            booking.status === 'Confirmed' ? 'primary' : 
                              booking.status === 'Cancelled' ? 'error' : 'neutral'
                        }
                        className="text-[10px] px-2 py-0.5"
                      >
                        {booking.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right font-mono text-sm text-tertiary whitespace-nowrap">
                      {booking.status === 'Completed' ? (
                        `+EGP ${booking.priceSnapshot?.guideRate?.toLocaleString() || 0}`
                      ) : (
                        <span className="opacity-30">--</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            <TablePaginationFooter 
              pagination={pagination} 
              onPageChange={setPage} 
              itemNameKey="table.bookings"
              namespace="Bookings.ledger"
            />
          </>
        )}
      </div>
      
      <div className="p-4 bg-surface-container/10 border-t border-outline-variant/5">
        <Typography.Body className="text-[9px] uppercase font-mono tracking-widest text-center text-on-surface/30">
          Encrypted Historical Ledger — Unauthorized duplication prohibited.
        </Typography.Body>
      </div>
    </div>
  );
}

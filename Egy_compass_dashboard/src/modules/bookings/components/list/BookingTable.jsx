import React from "react";
import { useTranslations, useLocale } from "next-intl";
import { ChevronRight } from "lucide-react";
import { Link, useRouter } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Badge } from "@/src/components/shared/ui/Badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/src/components/shared/ui/Table";
import { cn } from "@/src/utils/cn";

/**
 * Booking Status Badge mapping
 */
const getStatusBadge = (status, t) => {
  switch (status) {
    case 'Confirmed':
      return <Badge className="bg-success/10 text-success border-success/20">{t("status.Confirmed", { defaultValue: "Confirmed" })}</Badge>;
    case 'Completed':
      return <Badge className="bg-primary/10 text-primary border-primary/20">{t("status.Completed", { defaultValue: "Completed" })}</Badge>;
    case 'Cancelled':
      return <Badge className="bg-error/10 text-error border-error/20">{t("status.Cancelled", { defaultValue: "Cancelled" })}</Badge>;
    case 'Pending':
    default:
      return <Badge className="bg-warning/10 text-warning border-warning/20">{t("status.Pending", { defaultValue: "Pending" })}</Badge>;
  }
};

/**
 * Data Table for Bookings (Extruded Ledger Style)
 */
export function BookingTable({ bookings }) {
  const t = useTranslations("Bookings.ledger");
  const locale = useLocale();
  const router = useRouter();

  // Helper to format Date based on locale
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(locale === 'ar' ? 'ar-EG' : locale === 'fr' ? 'fr-FR' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Helper to get fullname safely
  const getFullName = (tourist) => {
    if (!tourist) return "Unknown Guest";
    if (tourist.name) return tourist.name;
    if (tourist.firstName || tourist.lastName) return `${tourist.firstName || ''} ${tourist.lastName || ''}`.trim();
    return "Unknown Guest";
  };

  // Helper to get initials
  const getInitials = (name) => {
    if (!name || name === "Unknown Guest") return "?";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  if (!bookings || bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-full min-h-[300px]">
        <Typography.Body className="text-on-surface/40 italic mb-2">
          {t("no_bookings", { defaultValue: "The ledger is currently empty." })}
        </Typography.Body>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="hidden sm:table-cell w-20 md:w-32">{t("table.id", { defaultValue: "Booking ID" })}</TableHead>
          <TableHead className="w-auto sm:w-1/3">{t("table.customer", { defaultValue: "Customer Name" })}</TableHead>
          <TableHead className="hidden lg:table-cell w-1/4">{t("table.landmark", { defaultValue: "Landmark" })}</TableHead>
          <TableHead className="hidden md:table-cell w-28 md:w-40">{t("table.date", { defaultValue: "Date" })}</TableHead>
          <TableHead className="w-24 md:w-32">{t("table.status", { defaultValue: "Status" })}</TableHead>
          <TableHead className="text-end w-20">{t("table.actions", { defaultValue: "Actions" })}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => {
          const guestName = getFullName(booking.touristId);
          return (
            <TableRow 
              key={booking._id} 
              onClick={() => router.push(`/bookings/${booking._id}`)}
              isClickable={true}
            >
              {/* ID - Hidden on mobile */}
              <TableCell className="font-mono text-primary text-[9px] sm:text-xs hidden sm:table-cell">
                #EC-{booking._id.substring(booking._id.length - 5).toUpperCase()}
              </TableCell>

              {/* Customer - Always visible, fluid font size */}
              <TableCell>
                <div className="flex items-center gap-1.5 sm:gap-3 overflow-hidden">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-[9px] sm:text-xs text-on-surface-variant font-mono border border-outline-variant/10 shadow-inner shrink-0">
                    {getInitials(guestName)}
                  </div>
                  <span className="font-medium text-on-surface text-[10px] sm:text-xs md:text-sm truncate">
                    {guestName}
                  </span>
                </div>
              </TableCell>

              {/* Landmark - Only on large screens */}
              <TableCell className="font-headline italic text-[11px] sm:text-sm text-on-surface/90 hidden lg:table-cell truncate">
                {booking.landmarkId?.name || "Unknown Location"}
              </TableCell>

              {/* Date - Only on tablets and up */}
              <TableCell className="font-mono text-[9px] sm:text-xs text-on-surface/70 hidden md:table-cell">
                {formatDate(booking.date)}
              </TableCell>

              {/* Status - Fixed widths to keep table stable */}
              <TableCell>
                <div className="scale-[0.85] sm:scale-100 origin-left">
                  {getStatusBadge(booking.status, t)}
                </div>
              </TableCell>

              {/* Action - Always visible */}
              <TableCell className="text-end">
                <span className="inline-flex material-symbols-outlined text-outline group-hover:text-primary transition-colors rtl:rotate-180 bg-surface-container-high group-hover:bg-primary/10 p-1 rounded-lg">
                  <ChevronRight size={14} className="sm:size-4" />
                </span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

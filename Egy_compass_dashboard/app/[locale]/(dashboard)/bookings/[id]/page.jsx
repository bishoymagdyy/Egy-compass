"use client";

import React, { use } from "react";
import { useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { useAuthStore } from "@/src/stores/authStore";
import { useBookingDetails, useUpdateBookingStatus, useCancelBooking } from "@/src/modules/bookings/hooks/useBookings";
import { Badge } from "@/src/components/shared/ui/Badge";
import { CheckCircle2, XCircle } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { BookingDetails } from "@/src/modules/bookings/components/details/BookingDetails";
import { GuideAssignmentPanel } from "@/src/modules/bookings/components/details/GuideAssignmentPanel";
import { BookingTimeline } from "@/src/modules/bookings/components/details/BookingTimeline";
import { CancelBookingModal } from "@/src/modules/bookings/components/details/CancelBookingModal";

export default function BookingDetailsPage({ params }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const t = useTranslations("Bookings");

  const { data: booking, isLoading, isError, error } = useBookingDetails(resolvedParams.id);
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateBookingStatus();
  const { mutate: cancelBooking, isPending: isCancelling } = useCancelBooking();

  const [isCancelModalOpen, setIsCancelModalOpen] = React.useState(false);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';
  
  // Safely check if the currently logged-in user is the assigned guide for this booking
  const isAssignedGuide = user?.role === 'Guide' && booking?.guideId && 
    (booking.guideId.userId === user?._id || booking.guideId.userId === user?.userId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <Typography.Body className="font-mono text-on-surface/60 tracking-widest uppercase text-sm">
          {t("ledger.loading_records", { defaultValue: "Deciphering Records..." })}
        </Typography.Body>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 max-w-md mx-auto text-center">
        <AlertCircle className="w-16 h-16 text-error opacity-50" />
        <Typography.Headline level={3} className="text-error font-serif italic">
          {t("dossier.record_corrupted", { defaultValue: "Record Error" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface/60">
          {error?.response?.data?.message || t("ledger.error_loading", { defaultValue: "Error accessing the ledger." })}
        </Typography.Body>
        <button
          onClick={() => router.push('/bookings')}
          className="mt-4 px-6 py-2 border border-outline/20 hover:border-primary text-primary rounded-lg transition-colors font-mono text-xs uppercase tracking-widest"
        >
          {t("dossier.return_ledger", { defaultValue: "Return to Ledger" })}
        </button>
      </div>
    );
  }

  const handleStatusUpdate = (newStatus) => {
    updateStatus({ id: booking._id, status: newStatus });
  };

  const handleCancelConfirm = (reason) => {
    cancelBooking(
      { id: booking._id, cancelReason: reason },
      {
        onSuccess: () => {
          setIsCancelModalOpen(false);
        }
      }
    );
  };

  const isTerminal = booking.status === 'Completed' || booking.status === 'Cancelled';

  return (
    <div className="flex flex-col h-full w-full min-w-0">
      {/* Navigation Breadcrumb & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6 md:mb-10 w-full overflow-hidden">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={() => router.push('/bookings')}
            className="w-10 h-10 rounded-full bg-surface-container-high hover:bg-primary/10 flex items-center justify-center text-outline hover:text-primary transition-all shrink-0 rtl:rotate-180 group relative overflow-hidden"
          >
            <ArrowLeft size={20} className="relative z-10 group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="flex flex-col min-w-0">
            <Typography.HeaderMono className="text-[10px] text-primary tracking-widest uppercase opacity-70 truncate">
              {t("ledger.title", { defaultValue: "MANAGEMENT" }).toUpperCase()} / #{booking._id.substring(booking._id.length - 5).toUpperCase()}
            </Typography.HeaderMono>
            <Typography.Headline level={2} className="font-serif italic text-3xl md:text-5xl text-on-surface mt-1 truncate">
              {t("dossier.title", { defaultValue: "Reservation Dossier" })}
            </Typography.Headline>
          </div>
        </div>

        {/* Status Quick-Control Bar */}
        {(!isTerminal && (isAdmin || isAssignedGuide)) && (
          <div className="flex items-center gap-2 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/10 shadow-sm animate-in fade-in slide-in-from-right-4 duration-500">
            {booking.status === 'Confirmed' && (
              <button
                onClick={() => handleStatusUpdate('Completed')}
                disabled={isUpdating}
                className="flex items-center gap-2 px-4 py-2 hover:bg-success/10 text-success rounded-xl transition-all font-mono text-[10px] uppercase tracking-widest font-bold group"
              >
                <CheckCircle2 size={16} className="group-hover:scale-110 transition-transform" />
                {t("dossier.mark_completed", { defaultValue: "Mark Completed" })}
              </button>
            )}

            {/* Guides shouldn't cancel unless authorized, but if they are allowed, here it is. If Admin only, we can gate this. */}
            {isAdmin && (
              <button
                onClick={() => setIsCancelModalOpen(true)}
                disabled={isUpdating || isCancelling}
                className="flex items-center gap-2 px-4 py-2 hover:bg-error/10 text-error rounded-xl transition-all font-mono text-[10px] uppercase tracking-widest font-bold group"
              >
                <XCircle size={16} className="group-hover:scale-110 transition-transform" />
                {t("dossier.cancel_reservation", { defaultValue: "Cancel Reservation" })}
              </button>
            )}
          </div>
        )}

        {isTerminal && (
          <div className="py-2 px-4 rounded-xl font-mono text-[10px] uppercase tracking-widest border border-outline-variant/20 opacity-50 flex items-center gap-2">
            Status: {booking.status}
          </div>
        )}
      </div>

      {/* Split Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(350px,400px)] gap-6 xl:gap-10 items-start w-full min-w-0 pb-12">
        {/* Left Column: Dossier */}
        <div className="flex flex-col w-full min-w-0">
          <BookingDetails booking={booking} t={t} />
        </div>
        {/* Right Column: Assignment Engine & Timeline */}
        <div className="flex flex-col gap-6 w-full min-w-0 lg:sticky lg:top-24">
          <GuideAssignmentPanel booking={booking} t={t} />
          <BookingTimeline booking={booking} t={t} />
        </div>
      </div>
      <CancelBookingModal 
        isOpen={isCancelModalOpen} 
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelConfirm}
        isCancelling={isCancelling}
        t={t}
      />
    </div>
  );
}

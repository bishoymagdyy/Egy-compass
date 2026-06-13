"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useBookingDetails, useCancelBooking } from "../../hooks/useTourist";
import { Typography } from "@/src/components/shared/ui/Typography";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { BookingHeader } from "./booking-detail/BookingHeader";
import { BookingSummaryCard } from "./booking-detail/BookingSummaryCard";
import { GuideInfo } from "./booking-detail/GuideInfo";
import { CancelPanel } from "./booking-detail/CancelPanel";

export function BookingDetailClient({ id }) {
  const t = useTranslations("TouristProfile");
  const router = useRouter();

  const { data: booking, isLoading, isError } = useBookingDetails(id);
  const cancelMutation = useCancelBooking();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-black/90">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center bg-black/90 text-center px-4">
        <AlertTriangle size={48} className="text-error mb-4" />
        <Typography.Headline level={3} className="text-white mb-2">
          {t("booking_not_found", { defaultValue: "Booking Not Found" })}
        </Typography.Headline>
        <button
          onClick={() => router.back()}
          className="mt-6 text-primary hover:text-primary/80 flex items-center gap-2"
        >
          <ArrowLeft size={16} /> {t("back_to_dashboard", { defaultValue: "Back to Dashboard" })}
        </button>
      </div>
    );
  }

  const heroImage = booking.landmarkId?.heroImageUrl;
  const isCancellable = booking.status === "Pending" || booking.status === "Confirmed";

  return (
    <div className="min-h-screen w-full bg-surface py-12 px-4 md:px-8 font-sans mt-12">

      <div className="max-w-6xl mx-auto">
        {/* Navigation */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-on-surface/70 hover:text-primary transition-colors text-sm font-semibold"
        >
          <ArrowLeft size={16} /> {t("back_to_dashboard", { defaultValue: "Back to Dashboard" })}
        </button>

        {/* Hero Image */}
        {heroImage && (
          <div className="w-full h-64 md:h-96 rounded-3xl overflow-hidden mb-8 shadow-sm">
            <img
              src={heroImage}
              alt="Landmark"
              className="w-full h-full object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}

        {/* 2-Column Layout */}
        <div className="flex flex-col md:flex-row gap-12 items-start">

          {/* Left Column: Main Details */}
          <div className="flex-1 flex flex-col gap-10">
            <BookingHeader booking={booking} t={t} />

            <div className="h-px w-full bg-outline-variant/30" />

            <GuideInfo booking={booking} t={t} />

            <div className="h-px w-full bg-outline-variant/30" />

            <CancelPanel
              isCancellable={isCancellable}
              cancelMutation={cancelMutation}
              setIsCancelModalOpen={setIsCancelModalOpen}
              t={t}
            />
          </div>

          {/* Right Column: Sticky Summary Card */}
          <div className="w-full md:w-[380px] shrink-0 md:sticky md:top-24">
            <BookingSummaryCard booking={booking} t={t} />
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      <ConfirmationDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={() => {
          cancelMutation.mutate({ id: booking._id, reason: "Tourist cancelled" });
          setIsCancelModalOpen(false);
        }}
        title={t("confirm_cancellation", { defaultValue: "Confirm Cancellation" })}
        description={t("confirm_cancellation_desc", { defaultValue: "Are you sure you want to cancel this booking? This action cannot be undone." })}
        confirmText={t("yes_cancel", { defaultValue: "Yes, Cancel" })}
        cancelText={t("no_keep_it", { defaultValue: "No, Keep It" })}
        isDestructive={true}
      />
    </div>
  );
}

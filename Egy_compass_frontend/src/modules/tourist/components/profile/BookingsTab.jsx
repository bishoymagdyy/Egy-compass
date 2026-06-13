"use client";

import React, { useState } from "react";
import { useMyBookings } from "../../hooks/useTourist";
import { Typography } from "@/src/components/shared/ui/Typography";
import { MapPin, Calendar, Clock, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Pagination } from "@/src/components/shared/ui/Pagination";
import Link from "next/link";
import { WriteReviewModal } from "@/src/modules/review/components/WriteReviewModal";

export function BookingsTab({ t }) {
  const [page, setPage] = useState(1);
  const [reviewTarget, setReviewTarget] = useState(null);
  
  const { data, isLoading, isError } = useMyBookings({ page, limit: 5 });
  const bookings = data?.results || [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-surface-container-low rounded-2xl border border-outline-variant/10" />
        ))}
      </div>
    );
  }

  if (isError || !bookings) {
    return (
      <div className="bg-error/10 p-6 rounded-2xl text-error text-center">
        {t("error_loading_bookings", { defaultValue: "Failed to load bookings." })}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-surface-container rounded-3xl p-12 text-center border border-outline-variant/10 shadow-sm">
        <MapPin size={48} className="mx-auto text-primary/30 mb-4" />
        <Typography.Headline level={3} className="text-on-surface mb-2 font-serif italic text-2xl">
          {t("no_bookings_title", { defaultValue: "No Upcoming Adventures" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface/60 max-w-md mx-auto">
          {t("no_bookings_desc", { defaultValue: "Your travel ledger is currently empty. Explore Egypt's wonders and start booking your next journey." })}
        </Typography.Body>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {bookings.map((booking) => (
          <BookingCard key={booking._id} booking={booking} t={t} onReview={setReviewTarget} />
        ))}
      </div>
      
      {pagination && pagination.totalPages > 1 && (
        <Pagination 
          currentPage={pagination.page} 
          totalPages={pagination.totalPages} 
          onPageChange={setPage} 
        />
      )}
      
      <WriteReviewModal
        isOpen={!!reviewTarget}
        onClose={() => setReviewTarget(null)}
        targetId={reviewTarget?.targetId}
        targetType={reviewTarget?.targetType}
      />
    </div>
  );
}

function BookingCard({ booking, t, onReview }) {
  const isPast = new Date(booking.date) < new Date();
  const isCompleted = booking.status === "Completed";
  
  return (
    <div className={`flex flex-col sm:flex-row gap-6 bg-surface-container rounded-2xl p-4 md:p-6 border ${isPast ? 'border-outline-variant/5 opacity-70' : 'border-outline-variant/10 shadow-sm'} transition-all hover:border-primary/20 hover:shadow-md group`}>
      {/* Thumbnail */}
      <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 relative">
        {booking.landmarkId?.heroImageUrl ? (
          <img src={booking.landmarkId.heroImageUrl} alt={booking.landmarkId.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin size={32} className="text-on-surface/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-2 left-2 right-2">
          <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded backdrop-blur-md ${isPast ? 'bg-black/50 text-white/70' : 'bg-primary text-on-primary'}`}>
            {isPast ? t("status_past", { defaultValue: "Completed" }) : booking.status}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-col flex-grow justify-center">
        <Typography.Headline level={3} className="text-xl md:text-2xl font-serif italic text-on-surface mb-2">
          {booking.landmarkId?.name || "Unknown Location"}
        </Typography.Headline>
        
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tracking-widest uppercase text-on-surface/60 mb-4">
          <div className="flex items-center gap-1">
            <Calendar size={14} className="text-primary" />
            {format(new Date(booking.date), "MMM dd, yyyy")}
          </div>
          <div className="flex items-center gap-1">
            <Clock size={14} className="text-primary" />
            {booking.groupSize} {t("guests", { defaultValue: "Guests" })}
          </div>
        </div>

        <div className="mt-auto flex justify-between items-end">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-on-surface/40 block mb-1">
              {t("guide", { defaultValue: "Guide" })}
            </span>
            <span className="text-sm font-medium text-on-surface block">
              {booking.guideId ? booking.guideId.name : t("self_guided", { defaultValue: "Self-Guided" })}
            </span>
            {isCompleted && booking.guideId && (
              <button 
                onClick={() => onReview({ targetId: booking.guideId._id, targetType: "Guide" })}
                className="text-[10px] text-tertiary hover:underline uppercase tracking-widest mt-1 block"
              >
                {t("review_guide", { defaultValue: "Review Guide" })}
              </button>
            )}
          </div>

          <div className="flex flex-col items-end gap-2">
            <Link href={`/profile/bookings/${booking._id}`} className="text-primary hover:text-primary/80 flex items-center gap-1 text-xs uppercase tracking-widest font-bold transition-colors">
              {t("view_details", { defaultValue: "Details" })} <ArrowRight size={14} />
            </Link>
            {isCompleted && (
              <button 
                onClick={() => onReview({ targetId: booking.landmarkId._id, targetType: "Landmark" })}
                className="text-[10px] bg-tertiary/10 text-tertiary px-2 py-1 rounded hover:bg-tertiary/20 uppercase tracking-widest transition-colors"
              >
                {t("review_landmark", { defaultValue: "Review Landmark" })}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

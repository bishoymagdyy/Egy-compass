"use client";

import React from "react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useLocale } from "next-intl";

export function BookingTimeline({ booking, t }) {
  const locale = useLocale();
  
  // Local implementation of formatting
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(
      locale === 'ar' ? 'ar-EG' : locale === 'fr' ? 'fr-FR' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };
  
  // Logic to build the timeline dynamically based on current status
  const buildTimeline = () => {
    const steps = [];

    // Step 1: Always Created
    steps.push({
      label: t("dossier.timeline.created", { defaultValue: "Booking Created" }),
      timestamp: formatDate(booking.createdAt),
      active: true,
      completed: true,
    });

    // Step 2: Guide Assignment Status
    if (booking.requestGuide) {
       steps.push({
         label: booking.guideId ? t("dossier.timeline.guide_assigned", { defaultValue: "Guide Assigned" }) : t("dossier.timeline.awaiting_guide", { defaultValue: "Awaiting Guide" }),
         timestamp: booking.guideId ? formatDate(booking.updatedAt) : t("dossier.pending", { defaultValue: "Pending" }),
         active: !booking.guideId && booking.status !== 'Cancelled',
         completed: !!booking.guideId,
       });
    } else {
       steps.push({
         label: t("dossier.timeline.self_guided", { defaultValue: "Self-Guided Tour Selected" }),
         timestamp: formatDate(booking.createdAt),
         active: false,
         completed: true,
       });
    }

    // Step 3: Confirmation
    if (booking.status === 'Confirmed' || booking.status === 'Completed') {
       steps.push({
         label: t("dossier.timeline.confirmed", { defaultValue: "Booking Confirmed" }),
         timestamp: formatDate(booking.updatedAt),
         active: booking.status === 'Confirmed',
         completed: true,
       });
    } else if (booking.status === 'Cancelled') {
       steps.push({
         label: t("dossier.timeline.cancelled", { defaultValue: "Booking Cancelled" }),
         timestamp: booking.cancelledAt ? formatDate(booking.cancelledAt) : formatDate(booking.updatedAt),
         active: true,
         completed: false,
         isError: true,
       });
    }

    // Step 4: Completion
    if (booking.status === 'Completed') {
       steps.push({
         label: t("dossier.timeline.completed", { defaultValue: "Tour Completed" }),
         timestamp: formatDate(booking.updatedAt),
         active: true,
         completed: true,
       });
    }

    return steps;
  };

  const timelineSteps = buildTimeline();

  return (
    <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-sm mt-0 w-full">
      <Typography.HeaderMono className="text-on-surface/50 font-bold uppercase tracking-widest text-[10px] mb-8">
        Assignment Timeline
      </Typography.HeaderMono>
      
      <div className="relative pl-3 space-y-8">
        {/* The continuous vertical line */}
        <div className="absolute left-[15px] top-2 bottom-6 w-[2px] bg-outline-variant/10" />

        {timelineSteps.map((step, index) => {
          const isLast = index === timelineSteps.length - 1;
          return (
            <div key={index} className="relative flex items-start group">
              {/* Node Indicator */}
              <div 
                className={`absolute -left-3 w-[10px] h-[10px] rounded-full z-10 
                  ${step.isError ? 'bg-error shadow-[0_0_10px_rgba(255,82,82,0.8)]' : 
                    step.active ? 'bg-primary shadow-[0_0_10px_rgba(230,196,121,0.8)]' : 
                    step.completed ? 'bg-primary/40' : 'bg-outline-variant/30'
                  }`} 
                style={{ top: '6px' }}
              />

              <div className="ml-6 flex flex-col min-w-0">
                <Typography.Body className={`text-sm font-medium transition-colors ${
                  step.isError ? 'text-error' :
                  step.active ? 'text-on-surface' :
                  step.completed ? 'text-on-surface/80' : 'text-on-surface/40'
                }`}>
                  {step.label}
                </Typography.Body>
                <Typography.HeaderMono className={`text-[10px] mt-1 ${
                  step.active && !step.isError ? 'text-primary/80' : 'text-on-surface/40'
                }`}>
                  {step.timestamp}
                </Typography.HeaderMono>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

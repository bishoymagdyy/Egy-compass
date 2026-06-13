"use client";

import React from "react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { FileText, User, Users, CalendarDays, KeySquare, HelpCircle } from "lucide-react";

export function BookingDetails({ booking, t }) {
  const guestName = booking.touristId?.name || `${booking.touristId?.firstName || ''} ${booking.touristId?.lastName || ''}`.trim() || 'Unknown Traveler';
  const email = booking.touristId?.email || 'N/A';
  const landmarkName = booking.landmarkId?.name || "Unknown Landmark";
  
  // Format Date gracefully
  const expeditionDate = new Date(booking.date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="flex flex-col gap-6 w-full">
      
      {/* 1. Hero Dossier Header */}
      <div className="relative w-full min-h-[350px] md:min-h-[400px] rounded-3xl overflow-hidden border border-outline-variant/10 shadow-2xl group flex flex-col">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
          style={{ 
            backgroundImage: `url(${booking.landmarkId?.heroImageUrl || '/images/placeholders/landmark-placeholder.jpg'})`,
            backgroundPosition: 'center 40%',
            backgroundColor: '#1E1E1E'
          }}
        />
        
        {/* Grandient Overlay: matching the design (dark on left/top, fading to right) */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent z-10" />

        {/* Content */}
        <div className="relative z-20 p-6 md:p-10 flex flex-col flex-1 justify-between gap-6 w-full min-w-0">
          <div className="w-full min-w-0">
            <div className="inline-block bg-surface-container-highest/60 backdrop-blur-md border border-outline-variant/20 px-3 py-1.5 rounded-lg mb-4 shadow-sm">
              <Typography.HeaderMono className="text-[10px] text-primary tracking-widest uppercase font-bold">
                {t("dossier.primary_destination", { defaultValue: "Primary Destination" })}
              </Typography.HeaderMono>
            </div>
            <Typography.Headline level={2} className="text-3xl sm:text-4xl lg:text-5xl font-serif text-on-surface w-full leading-tight drop-shadow-md break-words pb-2">
              {landmarkName}
            </Typography.Headline>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-4 w-full flex-wrap">
             {/* Traveler Info */}
             <div className="min-w-[250px] pr-4 flex-1">
                <Typography.HeaderMono className="text-[10px] text-on-surface/50 tracking-widest uppercase mb-1">
                  {t("dossier.primary_traveler", { defaultValue: "Primary Traveler" })}
                </Typography.HeaderMono>
                <Typography.Headline level={3} className="text-2xl md:text-4xl font-serif italic text-primary">
                  {guestName}
                </Typography.Headline>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <User size={14} className="text-on-surface/40 shrink-0" />
                  <span className="text-sm font-mono text-on-surface/70 break-all">{email}</span>
                </div>
             </div>

             {/* Expedition Stats */}
             <div className="flex gap-4 md:gap-10 bg-surface-container-low/40 backdrop-blur-md p-4 rounded-2xl border border-outline-variant/10 shrink-0 flex-wrap sm:flex-nowrap">
                <div>
                  <Typography.HeaderMono className="text-[9px] text-on-surface/50 tracking-widest uppercase mb-1">
                    {t("dossier.expedition_date", { defaultValue: "Tour Date" })}
                  </Typography.HeaderMono>
                  <div className="flex items-center gap-2 text-on-surface font-medium whitespace-nowrap">
                    <CalendarDays size={16} className="text-primary shrink-0" />
                    {expeditionDate}
                  </div>
                </div>
                <div>
                  <Typography.HeaderMono className="text-[9px] text-on-surface/50 tracking-widest uppercase mb-1">
                    {t("dossier.group_comp", { defaultValue: "Group Size" })}
                  </Typography.HeaderMono>
                  <div className="flex items-center gap-2 text-on-surface font-medium whitespace-nowrap">
                    <Users size={16} className="text-primary shrink-0" />
                    {t("dossier.guests", { count: booking.groupSize < 10 ? `0${booking.groupSize}` : booking.groupSize, defaultValue: "{count} Guests" })}
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* 2. Metadata & Notes Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
        
        {/* Internal Metadata */}
        <div className="bg-surface-container-low rounded-3xl p-6 md:p-8 border border-outline-variant/10 relative overflow-hidden group flex flex-col h-full">
          <FileText className="absolute -top-4 -end-4 w-32 h-32 text-on-surface/[0.02] transform -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
          
          <Typography.HeaderMono className="text-[11px] text-secondary tracking-widest uppercase font-bold mb-6">
            {t("dossier.internal_metadata", { defaultValue: "Booking Metadata" })}
          </Typography.HeaderMono>
          
          <div className="space-y-4 relative z-10 w-full mt-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b border-outline-variant/5 gap-2">
              <span className="font-mono text-xs uppercase text-on-surface/50 tracking-wider">BOOKING_UID</span>
              <span className="font-mono text-sm text-primary break-all">#{booking._id.substring(booking._id.length - 8).toUpperCase()}</span>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b border-outline-variant/5 gap-2">
              <span className="font-mono text-xs uppercase text-on-surface/50 tracking-wider">STATUS_CODE</span>
              <div className={`px-2 py-1 font-bold uppercase tracking-widest font-mono text-[10px] rounded
                 ${booking.status === 'Confirmed' ? 'bg-success/10 text-success border border-success/20' : 
                   booking.status === 'Completed' ? 'bg-primary/10 text-primary border border-primary/20' : 
                   booking.status === 'Cancelled' ? 'bg-error/10 text-error border border-error/20' : 
                   'bg-secondary/10 text-secondary border border-secondary/20'}`}>
                {t(`ledger.status.${booking.status}`, { defaultValue: booking.status })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b border-outline-variant/5 gap-2 w-full min-w-0">
              <span className="font-mono text-xs uppercase text-on-surface/50 tracking-wider">AUTH_METHOD</span>
              <span className="font-mono text-xs uppercase text-on-surface break-words border border-outline-variant/20 px-2 py-0.5 rounded bg-surface-container max-w-full">
                {booking.paymentStatus === 'Paid' ? t("dossier.paid", { defaultValue: "PAID" }).toUpperCase() : t("dossier.pending", { defaultValue: "PENDING" }).toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Curator's Notes */}
        <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10">
           <Typography.HeaderMono className="text-[11px] text-primary tracking-widest uppercase font-bold mb-6 flex items-center gap-2">
             <KeySquare size={14} /> {t("dossier.curator_notes", { defaultValue: "Special Requests" })}
           </Typography.HeaderMono>

           {booking.specialRequests ? (
             <Typography.Body className="text-on-surface/80 leading-relaxed font-serif italic text-lg relative z-10">
               "{booking.specialRequests}"
             </Typography.Body>
           ) : (
             <div className="flex flex-col items-center justify-center p-4 text-center mt-4">
               <HelpCircle className="w-8 h-8 text-on-surface/20 mb-3" />
               <Typography.Body className="text-on-surface/40 leading-relaxed font-serif italic">
                 {t("dossier.no_notes", { defaultValue: "No special requests recorded for this traveler." })}
               </Typography.Body>
             </div>
           )}
        </div>

      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useLandmarkGuides } from "@/src/modules/landmarks/hooks/useLandmarks";
import { useAssignGuide } from "@/src/modules/bookings/hooks/useBookings";
import { Loader2, UserPlus, CheckCircle2, Navigation, Award, UserMinus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuthStore } from "@/src/stores/authStore";

export function GuideAssignmentPanel({ booking, t }) {
  const [selectedGuideId, setSelectedGuideId] = useState(null);
  const { mutate: assignGuide, isPending: isAssigning } = useAssignGuide();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  // Condition A: Independent Expedition (They didn't request a guide)
  // We still let Admins override this, but we show a warning state.
  const isIndependent = !booking.requestGuide;

  // Condition C: Already Assigned
  const isAssigned = !!booking.guideId;

  // Fetch Available Guides for this specific Landmark
  const { data, isLoading } = useLandmarkGuides(
    booking.landmarkId?._id, 
    { limit: 20 },
  );

  const availableGuides = data?.results || [];
  
  // Calculate Fee dynamically
  const durationHours = booking.durationMinutes ? booking.durationMinutes / 60 : 2;

  const handleAssign = () => {
    if (!selectedGuideId) return;
    assignGuide({ id: booking._id, guideId: selectedGuideId });
  };

  const handleRemoveAssignment = () => {
     // To 'remove' a guide, we assign null.
     // In a real production environment, you might have a dedicated endpoint or ensure null is allowed.
     // Assuming patch allows nullification for now.
     assignGuide({ id: booking._id, guideId: null });
  };

  // ------------------------------------------------------------------
  // STATE 1: ALREADY ASSIGNED
  // ------------------------------------------------------------------
  if (isAssigned) {
    const guide = booking.guideId;
    return (
      <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-primary/20 shadow-[0_0_40px_rgba(230,196,121,0.05)]">
        <Typography.Headline level={4} className="text-primary font-serif italic mb-6">
          {t("dossier.guide_panel.assigned_guide", { defaultValue: "Assigned Guide" })}
        </Typography.Headline>
        
        <div className="flex flex-col items-center text-center bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10">
          <div className="w-20 h-20 rounded-2xl overflow-hidden mb-4 border-2 border-primary/30">
             {guide?.avatar ? (
                <img src={guide.avatar} alt="Guide Avatar" className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full bg-surface-container-highest flex items-center justify-center">
                  <span className="text-xl font-serif text-primary">
                    {guide?.name ? guide.name.substring(0, 1).toUpperCase() : 'G'}
                  </span>
                </div>
             )}
          </div>
          <Typography.Headline level={3} className="text-on-surface font-medium text-lg leading-tight">
            {guide?.name || "Expert Guide"}
          </Typography.Headline>
          <Typography.HeaderMono className="text-[10px] text-primary mt-2 uppercase tracking-widest px-2 py-1 bg-primary/10 rounded-md">
            {t("dossier.guide_panel.approved_curator", { defaultValue: "Approved Guide" })}
          </Typography.HeaderMono>
          
          <div className="flex gap-4 mt-6 w-full px-4">
             <div className="flex-1 text-center">
               <span className="block font-mono text-lg text-on-surface">★ {guide?.rating || 'New'}</span>
               <span className="text-[9px] uppercase tracking-widest text-on-surface/50">{t("dossier.guide_panel.rating", { defaultValue: "Rating" })}</span>
             </div>
             <div className="w-[1px] bg-outline-variant/20" />
             <div className="flex-1 text-center">
               <span className="block font-mono text-lg text-on-surface">{guide?.hourlyRate || 0}</span>
               <span className="text-[9px] uppercase tracking-widest text-on-surface/50">{t("dossier.guide_panel.price_per_hour", { defaultValue: "EGP/HR" })}</span>
             </div>
          </div>
        </div>

        {isAdmin && (
          <button 
            onClick={handleRemoveAssignment}
            disabled={isAssigning}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-error/20 text-error hover:bg-error/10 transition-colors font-mono text-xs uppercase tracking-widest"
          >
            {isAssigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserMinus className="w-4 h-4" />}
            {t("dossier.guide_panel.remove_assignment", { defaultValue: "Remove Guide" })}
          </button>
        )}
      </div>
    );
  }

  // If not assigned and not an admin, don't show the assignment panel at all.
  if (!isAdmin) {
    return null;
  }

  // ------------------------------------------------------------------
  // STATE 2 & 3: AVAILABLE GUIDES SELECTION
  // ------------------------------------------------------------------
  return (
    <div className="bg-surface-container flex flex-col h-full rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <Typography.Headline level={4} className="text-on-surface font-serif italic">
          {t("dossier.guide_panel.title", { defaultValue: "Guide Selection" })}
        </Typography.Headline>
        <UserPlus className="text-primary w-5 h-5 opacity-50" />
      </div>

      {isIndependent && (
        <div className="bg-surface-container-highest border border-primary/20 rounded-xl p-4 mb-6">
           <Typography.Body className="text-xs text-on-surface/70 font-mono leading-relaxed">
             <span className="text-primary font-bold">{t("dossier.guide_panel.independent_tour", { defaultValue: "Self-Guided Tour" })}:</span> {t("dossier.guide_panel.independent_desc", { defaultValue: "The traveler booked this without requesting a guide." })}
           </Typography.Body>
        </div>
      )}

      {/* Guide List */}
      <div className="flex-1 overflow-y-auto no-scrollbar max-h-[400px] mb-6">
        {isLoading ? (
           <div className="flex items-center justify-center h-32">
             <Loader2 className="w-6 h-6 text-primary animate-spin" />
           </div>
        ) : availableGuides.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-32 text-center">
             <Navigation className="w-8 h-8 text-on-surface/20 mb-2" />
             <Typography.Body className="text-on-surface/50 italic text-sm">
               {t("dossier.guide_panel.no_guides", { defaultValue: "No guides are currently available." })}
             </Typography.Body>
           </div>
        ) : (
           <div className="flex flex-col gap-3 pr-2">
             {availableGuides.map(guide => (
               <div 
                 key={guide._id}
                 onClick={() => setSelectedGuideId(guide._id)}
                 className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all ${
                   selectedGuideId === guide._id 
                     ? 'bg-primary/10 border-primary shadow-sm' 
                     : 'bg-surface-container-low border-outline-variant/10 hover:border-primary/40'
                 }`}
               >
                 <div className="w-12 h-12 rounded-lg bg-surface-container-highest overflow-hidden shrink-0 border border-outline-variant/10">
                   {guide.avatar ? (
                     <img src={guide.avatar} alt={guide.name} className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center font-serif text-primary">
                       {guide.name.substring(0, 1)}
                     </div>
                   )}
                 </div>
                 
                 <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-center">
                     <Typography.Body className="font-medium text-sm text-on-surface truncate pr-2">
                       {guide.name}
                     </Typography.Body>
                     <div className="flex items-center gap-1 shrink-0">
                       <Award size={12} className="text-primary" />
                       <span className="text-[10px] font-mono text-on-surface/70">{guide.rating || 'New'}</span>
                     </div>
                   </div>
                   <Typography.Body className="text-[10px] uppercase tracking-widest text-on-surface/50 mt-1 truncate">
                     {guide.hourlyRate} {t("dossier.guide_panel.price_per_hour", { defaultValue: "EGP/HR" })}
                   </Typography.Body>
                 </div>

                 {selectedGuideId === guide._id && (
                   <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                 )}
               </div>
             ))}
           </div>
        )}
      </div>

      {/* Fee Calculator & Action */}
      <div className="mt-auto pt-6 border-t border-outline-variant/10">
         <div className="flex justify-between items-end mb-4">
            <div>
              <Typography.HeaderMono className="text-[9px] uppercase tracking-widest text-on-surface/50 mb-1">
                {t("dossier.guide_panel.estimated_fee", { defaultValue: "Estimated Guide Fee" })}
              </Typography.HeaderMono>
              <div className="text-2xl font-mono text-primary">
                {selectedGuideId ? (() => {
                  const g = availableGuides.find(g => g._id === selectedGuideId);
                  return `${(g?.hourlyRate * durationHours).toFixed(2)} EGP`;
                })() : '---'}
              </div>
            </div>
            <Typography.HeaderMono className="text-[9px] uppercase tracking-widest text-success px-2 py-1 bg-success/10 rounded">
              {t("dossier.guide_panel.available", { defaultValue: "Available" })}
            </Typography.HeaderMono>
         </div>

         <button 
           onClick={handleAssign}
           disabled={!selectedGuideId || isAssigning}
           className="w-full py-4 bg-primary text-on-primary font-mono text-xs uppercase tracking-[0.2em] font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(230,196,121,0.2)] hover:shadow-[0_0_30px_rgba(230,196,121,0.4)]"
         >
           {isAssigning ? <Loader2 className="w-4 h-4 animate-spin" /> : t("dossier.guide_panel.assign_btn", { defaultValue: "Assign Guide" })}
         </button>
      </div>

    </div>
  );
}

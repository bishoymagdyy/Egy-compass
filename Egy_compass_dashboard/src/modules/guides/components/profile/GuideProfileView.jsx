"use client";

import React, { useState, useEffect } from "react";
import { useMyGuideProfile, useUpdateSchedule } from "@/src/modules/guides/hooks/useGuides";
import { useUpdateAvatar } from "@/src/modules/auth/hooks/useAuth";
import { useAuthStore } from "@/src/stores/authStore";
import { uploadToCloud } from "@/src/utils/upload";
import { toast } from "sonner";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Loader2, User, Globe, CalendarDays, Clock, CheckCircle2, ShieldCheck, MapPin, Edit3 } from "lucide-react";
import { TimePicker } from "@/src/components/shared/ui/TimePicker";
import { useUpdateMyGuideProfile } from "../../hooks/useGuides";
import { EditGuideTranslationsModal } from "./EditGuideTranslationsModal";

export function GuideProfileView({ t }) {
  const user = useAuthStore((state) => state.user);
  const { data: profile, isLoading, isError, error } = useMyGuideProfile();
  const { mutate: updateSchedule, isPending: isUpdating } = useUpdateSchedule();
  const { mutate: updateProfileData, isPending: isUpdatingProfile } = useUpdateMyGuideProfile();
  const { mutate: updateAvatar, isPending: isUploadingAvatar } = useUpdateAvatar();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [workDays, setWorkDays] = useState([]);
  const [shiftStart, setShiftStart] = useState("");
  const [shiftEnd, setShiftEnd] = useState("");
  const [timezone, setTimezone] = useState("");

  useEffect(() => {
    if (profile) {
      setWorkDays(profile.workDays || []);
      setShiftStart(profile.shiftStart || "09:00");
      setShiftEnd(profile.shiftEnd || "17:00");
      setTimezone(profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [profile]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="bg-error/10 p-6 rounded-2xl text-error text-center">
        Error loading profile: {error?.message}
      </div>
    );
  }

  const toggleDay = (dayIndex) => {
    setWorkDays(prev => 
      prev.includes(dayIndex) 
        ? prev.filter(d => d !== dayIndex) 
        : [...prev, dayIndex].sort()
    );
  };

  const handleSaveSchedule = () => {
    updateSchedule({ workDays, shiftStart, shiftEnd, timezone });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const loadingToast = toast.loading("Uploading new avatar...");
      const url = await uploadToCloud(file, "/egy-compass/avatars");
      toast.dismiss(loadingToast);
      updateAvatar(url);
    } catch (err) {
      toast.error("Failed to upload image to cloud.");
    }
  };

  const handleSaveProfile = (formData) => {
    updateProfileData(formData, {
      onSuccess: () => setIsEditModalOpen(false)
    });
  };

  return (
    <>
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 xl:gap-10 items-start w-full min-w-0">
      
      {/* LEFT COLUMN: PUBLIC DOSSIER */}
      <div className="flex flex-col gap-6">
        
        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-3xl bg-surface-container-low border border-outline-variant/10 shadow-lg group p-6 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] group-hover:bg-primary/10 transition-colors duration-700 pointer-events-none" />
          
          {/* Avatar Area */}
          <div className="relative shrink-0 w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-surface-container shadow-2xl overflow-hidden bg-surface-container-high flex items-center justify-center z-10 group/avatar cursor-pointer">
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/webp"
              onChange={handleAvatarUpload}
              disabled={isUploadingAvatar}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              title="Change Profile Picture"
            />
            {isUploadingAvatar ? (
              <Loader2 size={40} className="text-primary animate-spin" />
            ) : user?.profileImage ? (
              <img src={user.profileImage} alt="Profile Avatar" className="w-full h-full object-cover group-hover/avatar:opacity-50 transition-opacity" />
            ) : (
              <User size={64} className="text-primary/50 group-hover/avatar:opacity-50 transition-opacity" />
            )}
            
            {/* Hover Overlay */}
            {!isUploadingAvatar && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity pointer-events-none">
                <span className="text-white text-xs font-bold tracking-widest uppercase">Upload</span>
              </div>
            )}

            {profile.isAvailable && !isUploadingAvatar && (
              <div className="absolute inset-0 border-4 border-success rounded-full pointer-events-none" />
            )}
          </div>
          
          {/* Info */}
          <div className="flex flex-col z-10 w-full text-center md:text-left">
             <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Typography.HeaderMono className="text-[10px] text-primary tracking-widest uppercase px-2 py-1 bg-primary/10 rounded font-bold">
                  {t("curator_approved", { defaultValue: "Curator Approved" })}
                </Typography.HeaderMono>
                <ShieldCheck className="w-4 h-4 text-success" />
             </div>
             <Typography.Headline level={2} className="font-serif italic text-3xl md:text-5xl text-on-surface mb-2">
               {profile.name}
             </Typography.Headline>
             
             <div className="flex flex-wrap gap-4 mt-4 justify-center md:justify-start">
               <div className="flex flex-col items-center md:items-start bg-surface-container p-3 rounded-xl border border-outline-variant/5">
                 <span className="text-[10px] uppercase tracking-widest text-on-surface/50 font-mono">Rating</span>
                 <span className="text-xl font-bold font-mono text-primary">★ {profile.rating?.toFixed(1) || 'N/A'}</span>
               </div>
               <div className="flex flex-col items-center md:items-start bg-surface-container p-3 rounded-xl border border-outline-variant/5">
                 <span className="text-[10px] uppercase tracking-widest text-on-surface/50 font-mono">Hourly Rate</span>
                 <span className="text-xl font-bold font-mono text-primary">{profile.hourlyRate} EGP</span>
               </div>
             </div>
          </div>
        </div>

        {/* Bio & Languages */}
        <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-sm relative overflow-hidden">
           <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/5 rounded-full blur-[60px] pointer-events-none" />
           <div className="flex items-center justify-between mb-6">
             <Typography.HeaderMono className="text-[11px] text-primary tracking-widest uppercase font-bold flex items-center gap-2 m-0">
               <User size={14} /> {t("bio_title", { defaultValue: "Public Bio" })}
             </Typography.HeaderMono>
             <Button variant="ghost" size="sm" onClick={() => setIsEditModalOpen(true)} className="h-8 text-xs">
               <Edit3 className="w-3.5 h-3.5 mr-2" />
               {t("edit_btn", { defaultValue: "Edit Bio & Translations" })}
             </Button>
           </div>
           <Typography.Body className="text-on-surface/80 leading-relaxed text-base">
             {profile.bio || "No public bio provided."}
           </Typography.Body>

           <div className="h-px bg-outline-variant/10 my-8 w-full" />

           <Typography.HeaderMono className="text-[11px] text-primary tracking-widest uppercase font-bold mb-6 flex items-center gap-2">
             <Globe size={14} /> {t("languages", { defaultValue: "Languages Spoken" })}
           </Typography.HeaderMono>
           <div className="flex flex-wrap gap-2">
             {profile.languages?.map(lang => (
               <span key={lang} className="px-3 py-1.5 bg-secondary/10 text-secondary border border-secondary/20 rounded-lg text-xs font-mono uppercase tracking-widest font-bold">
                 {lang}
               </span>
             ))}
           </div>
        </div>

        {/* Assigned Landmarks */}
        <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-sm">
           <Typography.HeaderMono className="text-[11px] text-primary tracking-widest uppercase font-bold mb-6 flex items-center gap-2">
             <MapPin size={14} /> {t("assigned_landmarks", { defaultValue: "Assigned Landmarks" })}
           </Typography.HeaderMono>
           {profile.assignedLandmarks?.length > 0 ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {profile.assignedLandmarks.map(landmarkId => (
                 <div key={landmarkId} className="flex items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/5">
                   <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                     <MapPin className="w-4 h-4 text-primary" />
                   </div>
                   <Typography.Body className="font-medium text-sm text-on-surface truncate">
                     Authorized Site
                   </Typography.Body>
                 </div>
               ))}
             </div>
           ) : (
             <Typography.Body className="text-on-surface/50 italic text-sm">
               No landmarks assigned yet.
             </Typography.Body>
           )}
        </div>
      </div>


      {/* RIGHT COLUMN: SCHEDULE MANAGEMENT */}
      <div className="flex flex-col gap-6 lg:sticky lg:top-24">
        <div className="bg-surface-container-low rounded-3xl p-6 md:p-8 border border-primary/20 shadow-[0_0_30px_rgba(230,196,121,0.05)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          
          <Typography.Headline level={4} className="text-primary font-serif italic mb-2 relative z-10">
            {t("schedule_title", { defaultValue: "Schedule & Availability" })}
          </Typography.Headline>
          <Typography.Body className="text-sm text-on-surface/60 mb-8 relative z-10">
            Control exactly when you are available to receive new reservations.
          </Typography.Body>

          {/* Work Days Picker */}
          <div className="mb-8 relative z-10">
            <Typography.HeaderMono className="text-[10px] text-on-surface/50 tracking-widest uppercase mb-4 flex items-center gap-2">
              <CalendarDays size={14} className="text-primary" /> {t("work_days", { defaultValue: "Work Days" })}
            </Typography.HeaderMono>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3, 4, 5, 6].map(day => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border text-sm font-medium transition-all ${
                    workDays.includes(day)
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-surface-container-highest border-outline-variant/10 text-on-surface/60 hover:border-primary/40"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                    workDays.includes(day) ? "bg-primary border-primary" : "border-outline-variant/40"
                  }`}>
                    {workDays.includes(day) && <CheckCircle2 className="w-3 h-3 text-on-primary" />}
                  </div>
                  {t(`days.${day}`, { defaultValue: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][day] })}
                </button>
              ))}
            </div>
          </div>

          {/* Shift Hours */}
          <div className="mb-8 relative z-30">
            <Typography.HeaderMono className="text-[10px] text-on-surface/50 tracking-widest uppercase mb-4 flex items-center gap-2">
              <Clock size={14} className="text-primary" /> {t("shift_hours", { defaultValue: "Shift Hours" })}
            </Typography.HeaderMono>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 relative z-20">
                <label className="text-[10px] uppercase tracking-widest text-on-surface/40 font-mono">
                  {t("shift_start", { defaultValue: "Start Time" })}
                </label>
                <TimePicker 
                  value={shiftStart}
                  onChange={setShiftStart}
                  placeholder="Start Time"
                />
              </div>
              <div className="flex flex-col gap-1 relative z-10">
                <label className="text-[10px] uppercase tracking-widest text-on-surface/40 font-mono">
                  {t("shift_end", { defaultValue: "End Time" })}
                </label>
                <TimePicker 
                  value={shiftEnd}
                  onChange={setShiftEnd}
                  placeholder="End Time"
                />
              </div>
            </div>
          </div>

          {/* Save Action */}
          <Button 
            onClick={handleSaveSchedule}
            disabled={isUpdating}
            className="w-full py-6 rounded-xl font-mono text-xs uppercase tracking-[0.2em] relative z-0 shadow-[0_0_20px_rgba(230,196,121,0.2)] hover:shadow-[0_0_30px_rgba(230,196,121,0.4)] transition-all overflow-hidden group"
          >
            {isUpdating ? (
              <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> {t("updating", { defaultValue: "Saving..." })}</span>
            ) : (
              <span className="flex items-center gap-2">{t("save_changes", { defaultValue: "Save Changes" })}</span>
            )}
          </Button>

        </div>
      </div>

    </div>
    
    <EditGuideTranslationsModal
      isOpen={isEditModalOpen}
      onClose={() => setIsEditModalOpen(false)}
      profile={profile}
      onSave={handleSaveProfile}
      isPending={isUpdatingProfile}
    />
    </>
  );
}

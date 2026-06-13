"use client";

import React from "react";
import { useAuthStore } from "@/src/stores/authStore";
import { useMyGuideProfile, useGuideBookings } from "@/src/modules/guides/hooks/useGuides";
import { GuideKPIs } from "./GuideKPIs";
import { UpcomingTours } from "./UpcomingTours";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Loader2, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export function GuideOverview() {
  const { user } = useAuthStore();
  const t = useTranslations("Dashboard.Guide");

  const { 
    data: profile, 
    isLoading: isProfileLoading, 
    isError: isProfileError 
  } = useMyGuideProfile();

  const { 
    data: toursResponse, 
    isLoading: isToursLoading 
  } = useGuideBookings(profile?._id, { status: "Confirmed", limit: 5 });

  const tours = toursResponse?.results || [];
  const upcomingCount = toursResponse?.totalResults || 0;

  if (isProfileLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 opacity-50">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <Typography.HeaderMono className="text-xs tracking-widest uppercase">
          {t("loading_workspace") || "Loading Workspace..."}
        </Typography.HeaderMono>
      </div>
    );
  }

  if (isProfileError || !profile) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-error/5 rounded-2xl border border-error/20">
        <AlertCircle className="w-10 h-10 text-error mb-4" />
        <Typography.Headline level={4} className="text-error mb-2">
          {t("profile_error") || "Profile Not Found"}
        </Typography.Headline>
        <Typography.Body className="opacity-70 text-center max-w-md">
          {t("profile_error_desc") || "We could not load your guide profile. Please ensure your license is approved by an administrator."}
        </Typography.Body>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-surface-container to-background p-8 md:p-12 border border-primary/20 shadow-lg group">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px] opacity-60 group-hover:opacity-80 transition-opacity duration-700 pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-tertiary/10 rounded-full blur-[60px] opacity-40 pointer-events-none" />
        
        <div className="relative z-10">
          <Typography.HeaderMono className="text-primary tracking-[0.3em] uppercase text-[10px] mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            Field Operative Status: Active
          </Typography.HeaderMono>
          <Typography.Headline level={1} className="font-headline italic text-on-surface mb-2 text-4xl md:text-5xl">
            {t("welcome_back", { name: user?.firstName || profile.name }) || `Welcome back, ${user?.firstName || profile.name}!`}
          </Typography.Headline>
          <Typography.Body className="opacity-70 max-w-xl text-lg mt-4">
            {t("schedule_subtitle") || "Here is your schedule and performance overview for this week."}
          </Typography.Body>
        </div>
      </div>

      {/* KPI Stats */}
      <GuideKPIs profile={profile} upcomingToursCount={upcomingCount} />

      {/* Upcoming Tours Timeline */}
      <UpcomingTours tours={tours} isLoading={isToursLoading} />
    </div>
  );
}

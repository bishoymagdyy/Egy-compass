"use client";

import React from "react";
import { useMyProfile } from "../../hooks/useTourist";
import { IdentityCard } from "./IdentityCard";
import { TravelPreferencesCard } from "./TravelPreferencesCard";

export function ProfilePreferencesTab({ t }) {
  const { data: profile, isLoading, isError } = useMyProfile();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6 animate-pulse">
        <div className="bg-surface-container-low h-80 rounded-3xl border border-outline-variant/10" />
        <div className="bg-surface-container-low h-96 rounded-3xl border border-outline-variant/10" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="bg-error/10 p-6 rounded-2xl text-error text-center">
        {t("error_loading_profile", { defaultValue: "Failed to load profile data." })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6">
      <IdentityCard user={profile.userId} t={t} />
      <TravelPreferencesCard preferences={profile.travelPreferences} t={t} />
    </div>
  );
}

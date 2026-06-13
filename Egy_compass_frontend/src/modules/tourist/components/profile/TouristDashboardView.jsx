"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { User, Calendar, MapPin, Shield } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

// Placeholders for the tabs
import { ProfilePreferencesTab } from "./ProfilePreferencesTab";
import { BookingsTab } from "./BookingsTab";
import { ItinerariesTab } from "./ItinerariesTab";
import { GuideStatusTab } from "./GuideStatusTab";

export function TouristDashboardView() {
  const t = useTranslations("TouristProfile");
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: t("tab_profile", { defaultValue: "Profile & Preferences" }), icon: User },
    { id: "bookings", label: t("tab_bookings", { defaultValue: "My Bookings" }), icon: Calendar },
    { id: "itineraries", label: t("tab_itineraries", { defaultValue: "Saved Itineraries" }), icon: MapPin },
    { id: "guide", label: t("tab_guide", { defaultValue: "Guide" }), icon: Shield },
  ];

  return (
    <div className="flex flex-col gap-8 w-full mt-14">
      {/* Dashboard Header */}
      <div className="flex items-center gap-4">
        <img
          src="/logo.svg"
          alt="Egy-Compass"
          className="w-12 h-12 md:w-16 md:h-16 object-contain drop-shadow-lg"
        />
        <div className="flex flex-col gap-2">
          <Typography.Headline level={1} className="font-serif italic text-primary text-3xl md:text-5xl">
            {t("welcome_title", { defaultValue: "Your Sanctuary" })}
          </Typography.Headline>
          <Typography.Body className="text-on-surface/70">
            {t("welcome_subtitle", { defaultValue: "Manage your travel preferences, upcoming tours, and custom itineraries." })}
          </Typography.Body>
        </div>
      </div>

      {/* Modern Glassmorphism Tab Bar */}
      <div className="flex w-full overflow-x-auto gap-2 p-1 bg-surface-container-high/50 backdrop-blur-md rounded-2xl border border-outline-variant/10 shadow-inner">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-mono tracking-widest uppercase text-xs font-bold shrink-0 ${isActive
                ? "bg-primary text-on-primary shadow-lg scale-[1.02]"
                : "text-on-surface/60 hover:bg-surface-container hover:text-on-surface hover:scale-[1.02]"
                }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Area */}
      <div className="w-full min-h-[50vh] relative">
        {activeTab === "profile" && <ProfilePreferencesTab t={t} />}
        {activeTab === "bookings" && <BookingsTab t={t} />}
        {activeTab === "itineraries" && <ItinerariesTab t={t} />}
        {activeTab === "guide" && <GuideStatusTab />}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { DollarSign, Star, CalendarDays } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export function GuideKPIs({ profile, upcomingToursCount }) {
  const t = useTranslations("Dashboard.Guide");

  const kpis = [
    {
      label: t("total_earnings") || "Total Earnings",
      value: `${profile?.totalEarnings || 0} EGP`,
      icon: DollarSign,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: t("current_rating") || "Current Rating",
      value: profile?.rating ? `${parseFloat(profile.rating).toFixed(2)} / 5.0` : "New",
      icon: Star,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: t("upcoming_tours") || "Upcoming Tours",
      value: upcomingToursCount || 0,
      icon: CalendarDays,
      color: "text-info",
      bg: "bg-info/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <div 
            key={index}
            className="group relative p-6 bg-surface-container rounded-2xl border border-outline-variant/10 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 overflow-hidden"
          >
            {/* Hover Gradient Glow */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-[0.03] transition-opacity duration-700 bg-gradient-to-br ${kpi.color.replace('text-', 'from-')} to-background`} />
            
            <div className="relative z-10 flex flex-col gap-6">
              <div className="flex items-start justify-between">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${kpi.bg} ${kpi.color} shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className={`w-1.5 h-1.5 rounded-full ${kpi.color} opacity-40 group-hover:opacity-100 group-hover:animate-ping transition-opacity duration-500`} />
              </div>
              
              <div>
                <Typography.HeaderMono className="text-[10px] opacity-50 uppercase tracking-widest mb-2 group-hover:opacity-80 transition-opacity">
                  {kpi.label}
                </Typography.HeaderMono>
                <Typography.Headline level={2} className="font-headline italic tracking-tight group-hover:text-primary transition-colors duration-300">
                  {kpi.value}
                </Typography.Headline>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

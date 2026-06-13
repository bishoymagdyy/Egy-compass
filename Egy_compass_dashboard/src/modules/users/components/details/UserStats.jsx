"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { MapPin, Calendar, ShieldCheck, AlertTriangle } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export function UserStats({ user, stats }) {
  const t = useTranslations("Users.profile");

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
      <StatCard 
        label={t("stats.trips")} 
        value={stats.totalBookings || 0} 
        icon={<MapPin size={20} />} 
      />
      <StatCard 
        label={t("stats.age")} 
        value={getAccountAge(user.createdAt)} 
        icon={<Calendar size={20} />} 
      />
      <StatCard 
        label={t("stats.verdict")} 
        value={user.isSuspended ? t("status.compromised") : t("status.exemplary")} 
        icon={user.isSuspended ? <AlertTriangle size={20} className="text-error" /> : <ShieldCheck size={20} className="text-emerald-500" />} 
      />
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/5 group hover:border-primary/20 transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-primary/5 text-primary group-hover:bg-primary/10 transition-colors">
          {icon}
        </div>
        <div>
          <Typography.Body className="text-[10px] font-mono uppercase tracking-widest opacity-80 dark:opacity-50 text-on-surface leading-none mb-1.5">
            {label}
          </Typography.Body>
          <Typography.Headline level={4} className="text-xl font-serif italic text-on-surface">
            {value}
          </Typography.Headline>
        </div>
      </div>
    </div>
  );
}

function getAccountAge(createdAt) {
  if (!createdAt) return "N/A";
  const start = new Date(createdAt);
  const now = new Date();
  const diffDays = Math.ceil((now - start) / (1000 * 60 * 60 * 24));
  if (diffDays < 30) return `${diffDays} Days`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} Months`;
}

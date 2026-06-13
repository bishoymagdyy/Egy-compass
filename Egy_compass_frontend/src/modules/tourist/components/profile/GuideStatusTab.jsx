"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  Star,
  MapPin,
  Save,
} from "lucide-react";
import { useGuideProfile, useUpdateSchedule } from "@/src/modules/guides/hooks/useGuide";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useRouter } from "@/src/i18n/navigation";

const WEEKDAYS = [
  { id: 0, label: "Sun" },
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
];

function ApprovedDashboard({ profile }) {
  const t = useTranslations("GuideProfile");
  const { mutate: updateSchedule, isPending } = useUpdateSchedule();

  const [workDays, setWorkDays] = useState(profile.workDays || [0, 1, 2, 3, 4, 5, 6]);
  const [shiftStart, setShiftStart] = useState(profile.shiftStart || "09:00");
  const [shiftEnd, setShiftEnd] = useState(profile.shiftEnd || "17:00");

  const toggleDay = (day) => {
    setWorkDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSave = () => {
    updateSchedule({ workDays, shiftStart, shiftEnd, timezone: profile.timezone || "Africa/Cairo" });
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            icon: Star,
            label: t("stats_rating", { defaultValue: "Rating" }),
            value: profile.rating ? profile.rating.toFixed(1) : t("stats_new", { defaultValue: "New" }),
            sub: profile.reviewCount ? t("stats_reviews", { count: profile.reviewCount, defaultValue: `${profile.reviewCount} reviews` }) : t("stats_no_reviews", { defaultValue: "No reviews yet" }),
          },
          {
            icon: DollarSign,
            label: t("stats_hourly", { defaultValue: "Hourly Rate" }),
            value: `${profile.hourlyRate?.toLocaleString()} EGP`,
            sub: t("stats_per_hour", { defaultValue: "Per hour" }),
          },
          {
            icon: MapPin,
            label: t("stats_cities", { defaultValue: "Cities" }),
            value: profile.availableCities?.length || 0,
            sub: profile.availableCities?.slice(0, 2).join(", ") || "—",
          },
          {
            icon: DollarSign,
            label: t("stats_earned", { defaultValue: "Total Earned" }),
            value: `${(profile.totalEarnings || 0).toLocaleString()} EGP`,
            sub: t("stats_lifetime", { defaultValue: "Lifetime earnings" }),
          },
        ].map(({ icon: Icon, label, value, sub }) => (
          <div
            key={label}
            className="bg-surface-container-high rounded-2xl p-4 border border-outline-variant/15"
          >
            <div className="flex items-center gap-2 text-primary mb-2">
              <Icon size={14} />
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-on-surface-variant">
                {label}
              </span>
            </div>
            <p className="text-xl font-black text-on-surface">{value}</p>
            <p className="text-xs text-on-surface-variant mt-0.5 truncate">{sub}</p>
          </div>
        ))}
      </div>

      {/* Schedule Editor */}
      <div className="bg-surface-container rounded-2xl border border-outline-variant/15 p-6">
        <Typography.Headline level={3} className="text-base font-bold text-on-surface mb-5">
          {t("schedule_title", { defaultValue: "Schedule & Availability" })}
        </Typography.Headline>

        {/* Work Days */}
        <div className="mb-5">
          <Typography.Label className="text-xs text-on-surface-variant uppercase tracking-widest font-mono font-bold mb-3 block">
            {t("work_days", { defaultValue: "Work Days" })}
          </Typography.Label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => toggleDay(id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                  workDays.includes(id)
                    ? "bg-primary text-on-primary shadow-md shadow-primary/20"
                    : "bg-surface-container-high text-on-surface-variant border border-outline-variant/20 hover:border-primary/30"
                }`}
              >
                {t(`days_short.${id}`, { defaultValue: label })}
              </button>
            ))}
          </div>
        </div>

        {/* Shift Times */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <Input
            label={t("shift_start", { defaultValue: "Shift Start" })}
            type="time"
            value={shiftStart}
            onChange={(e) => setShiftStart(e.target.value)}
          />
          <Input
            label={t("shift_end", { defaultValue: "Shift End" })}
            type="time"
            value={shiftEnd}
            onChange={(e) => setShiftEnd(e.target.value)}
          />
        </div>

        <Button onClick={handleSave} isLoading={isPending} className="gap-2">
          <Save size={14} />
          {t("save_changes", { defaultValue: "Save Schedule" })}
        </Button>
      </div>
    </div>
  );
}

export function GuideStatusTab() {
  const router = useRouter();
  const t = useTranslations("GuideProfile");
  const { data: profile, isLoading } = useGuideProfile({ enabled: true });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  // No application yet
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <Clock className="w-10 h-10 text-primary" />
        </div>
        <Typography.Headline level={2} className="text-2xl font-bold text-on-surface mb-3">
          {t("status_become_title", { defaultValue: "Become a Tour Guide" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-md mb-8">
          {t("status_become_desc", { defaultValue: "Share your knowledge of Egypt's history and culture. Apply to become a verified guide and earn on your own schedule." })}
        </Typography.Body>
        <Button onClick={() => router.push("/guides/apply")} className="px-8 h-12 shadow-xl shadow-primary/20">
          {t("status_apply_btn", { defaultValue: "Apply Now" })}
        </Button>
      </div>
    );
  }

  // Pending
  if (profile.licenseStatus === "Pending") {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4">
        <div className="w-20 h-20 rounded-full bg-amber-500/10 flex items-center justify-center mb-6 animate-pulse">
          <Clock className="w-10 h-10 text-amber-500" />
        </div>
        <Typography.Headline level={2} className="text-2xl font-bold text-on-surface mb-3">
          {t("status_pending_title", { defaultValue: "Application Under Review" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-md">
          {t("status_pending_desc", { defaultValue: "Your application is being reviewed by our team. You'll receive a notification once a decision has been made. This typically takes 1–3 business days." })}
        </Typography.Body>
      </div>
    );
  }

  // Rejected
  if (profile.licenseStatus === "Rejected") {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4">
        <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-error" />
        </div>
        <Typography.Headline level={2} className="text-2xl font-bold text-on-surface mb-3">
          {t("status_rejected_title", { defaultValue: "Application Declined" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-md mb-8">
          {t("status_rejected_desc", { defaultValue: "Unfortunately, your guide application was not approved at this time. You are welcome to update your information and re-apply." })}
        </Typography.Body>
        <Button onClick={() => router.push("/guides/apply")} className="px-8 h-12">
          {t("status_reapply_btn", { defaultValue: "Re-Apply" })}
        </Button>
      </div>
    );
  }

  // Approved — show full mini dashboard
  if (profile.licenseStatus === "Approved") {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <Typography.Headline level={3} className="text-lg font-bold text-on-surface">
              {t("status_active_title", { defaultValue: "Active Guide" })}
            </Typography.Headline>
            <p className="text-sm text-on-surface-variant">
              {t("status_active_desc", { defaultValue: "You appear in the public guide directory" })}
            </p>
          </div>
        </div>
        <ApprovedDashboard profile={profile} />
      </div>
    );
  }

  return null;
}

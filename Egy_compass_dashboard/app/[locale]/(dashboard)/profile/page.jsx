"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { GuideProfileView } from "@/src/modules/guides/components/profile/GuideProfileView";

export default function GuideProfilePage() {
  const t = useTranslations("GuideProfile");

  return (
    <div className="flex flex-col gap-6 md:gap-10 h-full max-w-[1200px] mx-auto w-full min-w-0 pb-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-4 px-1">
        <div>
          <Typography.Headline level={2} className="text-3xl md:text-5xl font-serif text-primary">
            {t("title", { defaultValue: "My Profile" })}
          </Typography.Headline>
          <Typography.HeaderMono className="text-xs text-on-surface/40 mt-2 uppercase tracking-[0.2em]">
            {t("subtitle", { defaultValue: "Manage your availability and public profile." })}
          </Typography.HeaderMono>
        </div>
      </header>

      {/* Profile Content */}
      <GuideProfileView t={t} />
    </div>
  );
}

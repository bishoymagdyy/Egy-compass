"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Badge } from "@/src/components/shared/ui/Badge";
import { PendingApplications } from "./PendingApplications";
import { GuideList } from "./GuideList";
import { usePendingGuides } from "../../hooks/useGuides";

export function GuidesPage() {
  const t = useTranslations("Guides");
  const [activeTab, setActiveTab] = useState("pending"); // 'pending' | 'directory'
  
  // We fetch pending guides lightly here just to get the total queue count for the badge
  const { data } = usePendingGuides({ page: 1, limit: 1 });
  const pendingCount = data?.pagination?.totalResults || 0;

  return (
    <main className="w-full h-full max-w-7xl mx-auto flex flex-col pt-4">
      {/* Page Header */}
      <div className="mb-6">
        <Typography.Headline level={2} className="text-on-surface mb-2">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-2xl">
          {t("subtitle")}
        </Typography.Body>
      </div>

      {/* Custom Tab Switcher */}
      <div className="flex border-b border-outline-variant/20 mb-6 w-full overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab("pending")}
          className={`flex items-center gap-2 whitespace-nowrap px-6 py-3 font-medium transition-colors border-b-2 text-sm sm:text-base ${
            activeTab === "pending"
              ? "border-tertiary text-tertiary"
              : "border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
          }`}
        >
          {t("tabs.pending")}
          {pendingCount > 0 && (
            <Badge variant={activeTab === "pending" ? "default" : "neutral"} className={activeTab === "pending" ? "bg-tertiary text-on-primary" : ""}>
              {pendingCount}
            </Badge>
          )}
        </button>

        <button
          onClick={() => setActiveTab("directory")}
          className={`px-6 py-3 whitespace-nowrap font-medium transition-colors border-b-2 text-sm sm:text-base ${
            activeTab === "directory"
              ? "border-tertiary text-tertiary"
              : "border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
          }`}
        >
          {t("tabs.directory")}
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-grow bg-surface-container-low rounded-2xl border border-outline-variant/10 p-4 sm:p-6 shadow-sm min-h-[500px]">
        {activeTab === "pending" && <PendingApplications />}
        {activeTab === "directory" && <GuideList />}
      </div>
    </main>
  );
}

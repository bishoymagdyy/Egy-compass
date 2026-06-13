"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { CheckCheck, Plus } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

export function NotificationsHeader({
  unreadCount,
  onMarkAllRead,
  isMarkingAllRead,
  onCreateTest,
  isCreatingTest
}) {
  const t = useTranslations("Notifications");

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 md:gap-4">
      <div className="min-w-0">
        <Typography.Headline level={1} className="text-2xl md:text-3xl font-serif italic text-primary mb-1">
          {t("title") || "Notifications"}
        </Typography.Headline>
        <Typography.Body className="opacity-60 text-xs md:text-sm truncate">
          {t("subtitle") || "Stay updated with your latest activities"}
        </Typography.Body>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {unreadCount > 0 && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={onMarkAllRead}
            disabled={isMarkingAllRead}
            className="gap-2 text-xs md:text-sm"
          >
            <CheckCheck className="w-4 h-4" />
            <span className="hidden sm:inline">{t("mark_all_read") || "Mark all as read"}</span>
          </Button>
        )}

        <Button 
          variant="ghost" 
          size="sm"
          onClick={onCreateTest}
          disabled={isCreatingTest}
          className="gap-2 text-primary"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{isCreatingTest ? "Creating..." : "Test"}</span>
        </Button>
      </div>
    </div>
  );
}

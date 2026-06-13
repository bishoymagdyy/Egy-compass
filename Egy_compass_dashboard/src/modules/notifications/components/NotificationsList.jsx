"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Bell } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { NotificationItem } from "@/src/components/shared/ui/NotificationItem";

export function NotificationsList({
  notifications,
  isLoading,
  isError,
  onRetry,
  onRead,
  filterState
}) {
  const t = useTranslations("Notifications");

  if (isLoading) {
    return (
      <div className="space-y-2 md:space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 md:h-20 rounded-lg md:rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-12 md:p-20 text-center opacity-40">
        <Bell className="w-10 md:w-12 mb-3 md:mb-4" />
        <Typography.Body>{t("error_loading") || "Failed to load notifications"}</Typography.Body>
        <Button variant="link" onClick={onRetry} className="text-primary mt-2">
          {t("try_again") || "Try Again"}
        </Button>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 md:p-20 text-center bg-surface-container-low rounded-2xl md:rounded-3xl border border-dashed border-outline-variant/20">
        <Bell className="w-10 md:w-12 text-on-surface/20 mb-3 md:mb-4" />
        <Typography.Body className="opacity-40 italic text-sm">
          {filterState === "unread" 
            ? t("no_unread") || "No unread notifications"
            : filterState === "read"
            ? t("no_read") || "No read notifications"
            : t("no_notifications") || "No notifications yet"}
        </Typography.Body>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification._id}
          notification={notification}
          onRead={onRead}
        />
      ))}
    </div>
  );
}

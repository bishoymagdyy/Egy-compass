"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bell, CheckCheck, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { NotificationItem } from "@/src/components/shared/ui/NotificationItem";
import {
  useNotificationsDropdown,
  useMarkNotificationRead,
  useMarkAllNotificationsRead
} from "@/src/modules/notifications/hooks/useNotifications";
import { cn } from "@/src/utils/cn";

/**
 * NotificationDropdown - Bell icon with popup showing recent notifications
 */
export function NotificationDropdown() {
  const t = useTranslations("Notifications");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { data, isLoading, isError } = useNotificationsDropdown();
  const { mutate: markAsRead, isPending: isMarkingRead } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();

  const notifications = data?.results || [];
  const unreadCount = data?.unreadCount || 0;

  // Close dropdown on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleMarkAsRead = (id) => {
    if (!isMarkingRead) {
      markAsRead(id);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "relative w-10 h-10 rounded-xl transition-all flex items-center justify-center",
          isOpen
            ? "bg-surface-container-high border border-primary/20"
            : "hover:bg-surface-container-high text-on-surface/60 hover:text-primary"
        )}
      >
        <Bell className="w-5 h-5" />

        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -end-1 w-5 h-5 bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className={cn(
          "absolute top-full end-0 mt-3 w-80 sm:w-96",
          "bg-background border border-outline-variant/20",
          "rounded-2xl shadow-2xl overflow-hidden",
          "animate-in fade-in slide-in-from-top-2 duration-200",
          "z-50"
        )}>
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between bg-surface-container-low/20 border-b border-outline-variant/10">
            <div>
              <Typography.Headline level={5} className="text-sm font-semibold">
                {t("title") || "Notifications"}
              </Typography.Headline>
              {unreadCount > 0 && (
                <Typography.Body className="text-xs text-on-surface/60">
                  {unreadCount} {t("unread") || "unread"}
                </Typography.Body>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={() => markAllRead()}
                disabled={isMarkingAll}
                className="text-xs text-primary hover:text-primary/80 font-medium transition-colors disabled:opacity-50"
              >
                {t("mark_all_read") || "Mark all read"}
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : isError ? (
              <div className="p-6 text-center">
                <Typography.Body className="text-sm text-error">
                  {t("error_loading") || "Failed to load notifications"}
                </Typography.Body>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="w-8 h-8 mx-auto text-on-surface/20 mb-2" />
                <Typography.Body className="text-sm text-on-surface/40">
                  {t("no_notifications") || "No notifications yet"}
                </Typography.Body>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onRead={handleMarkAsRead}
                    variant="compact"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 bg-surface-container-lowest/50 border-t border-outline-variant/10">
            <Link
              href="/notifications"
              className="block text-center text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              {t("view_all") || "View all notifications"} →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
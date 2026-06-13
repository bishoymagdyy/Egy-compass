"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Filter, Bell } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Select } from "@/src/components/shared/ui/Select";

export function NotificationsFilter({ filter, onFilterChange, unreadCount }) {
  const t = useTranslations("Notifications");

  const FILTERS = [
    { value: "all", label: t("filter_all") || "All" },
    { value: "unread", label: t("filter_unread") || "Unread" },
    { value: "read", label: t("filter_read") || "Read" },
  ];

  return (
    <div className="p-3 md:p-4 bg-surface-container-low border-outline-variant/10 shadow-sm rounded-xl md:rounded-2xl flex flex-wrap items-center gap-2 md:gap-4">
      <div className="flex items-center gap-2 shrink-0">
        <Filter className="w-4 h-4 text-on-surface/40" />
        <Typography.Body className="text-sm text-on-surface/60">
          {t("filter") || "Filter"}:
        </Typography.Body>
      </div>
      
      <Select 
        value={String(filter)}
        onChange={(valOrEvent) => {
          const newValue = valOrEvent?.target?.value || valOrEvent;
          onFilterChange(newValue);
        }}
        className="bg-surface-container border-outline-variant/5 h-9 md:h-10 text-sm min-w-[100px] md:min-w-[120px]"
      >
        {FILTERS.map((f) => (
          <option key={f.value} value={f.value}>{f.label}</option>
        ))}
      </Select>
      
      <div className="ms-auto flex items-center gap-2 opacity-60 font-mono text-[9px] md:text-[10px] uppercase tracking-widest">
        <Bell className="w-3 h-3 text-primary" />
        <span>{unreadCount} {t("unread") || "unread"}</span>
      </div>
    </div>
  );
}

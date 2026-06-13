"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Mail, Clock, ShieldCheck } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export function UserPrimaryInfo({ user }) {
  const t = useTranslations("Users.profile");

  return (
    <div className="space-y-8">
      <section>
        <Typography.Body className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-80 dark:opacity-50 text-on-surface mb-4">
          {t("vital_records")}
        </Typography.Body>
        <div className="space-y-4">
          <RecordEntry 
            icon={<Mail size={16} />} 
            label={t("email")} 
            value={user.email} 
          />
          <RecordEntry 
            icon={<Clock size={16} />} 
            label={t("joined")} 
            value={new Date(user.createdAt).toLocaleDateString()} 
          />
          <RecordEntry 
            icon={<ShieldCheck size={16} />} 
            label={t("auth_provider")} 
            value={user.authProvider} 
          />
        </div>
      </section>
    </div>
  );
}

function RecordEntry({ icon, label, value }) {
  return (
    <div className="flex items-start gap-4">
      <div className="mt-1 text-on-surface/80 dark:text-on-surface/50">{icon}</div>
      <div>
        <Typography.Body className="text-[10px] font-mono uppercase tracking-tighter opacity-80 dark:opacity-50 text-on-surface leading-none mb-1">
          {label}
        </Typography.Body>
        <Typography.Body className="text-sm font-semibold break-all">
          {value || "N/A"}
        </Typography.Body>
      </div>
    </div>
  );
}

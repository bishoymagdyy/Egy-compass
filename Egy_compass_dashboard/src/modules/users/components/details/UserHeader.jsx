"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { Avatar } from "@/src/components/shared/ui/Avatar";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

export function UserHeader({ user }) {
  const t = useTranslations("Users.profile");

  return (
    <div className="relative p-8 sm:p-12 border-b border-outline-variant/5 bg-gradient-to-br from-surface-container-low to-transparent">
      <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
        <div className="relative group">
          <Avatar 
            src={user.profileImage} 
            name={`${user.firstName} ${user.lastName}`}
            className="w-32 h-32 border-2 border-primary/20 shadow-xl transition-transform duration-500 group-hover:scale-105"
          />
          <div className={cn(
            "absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-surface-container-lowest flex items-center justify-center shadow-lg",
            user.isSuspended ? "bg-error text-on-error" : "bg-emerald-500 text-white"
          )}>
            {user.isSuspended ? <AlertTriangle size={14} /> : <ShieldCheck size={14} />}
          </div>
        </div>

        <div className="text-center md:text-start">
          <Typography.Headline className="text-4xl font-serif italic text-on-surface mb-2">
            {user.firstName} {user.lastName}
          </Typography.Headline>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <Badge variant="outline" className="opacity-80 dark:opacity-60 border-outline-variant/20 uppercase tracking-tighter text-[10px]">
              {user.role ? t(`tags.${user.role.toLowerCase()}`) : ''}
            </Badge>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 uppercase tracking-tighter text-[10px]">
              {user.authProvider ? t(`tags.${user.authProvider.toLowerCase()}`) : ''}
            </Badge>
            <Badge variant={user.isSuspended ? "error" : "success"}>
              {user.isSuspended ? t("status.compromised") : t("status.exemplary")}
            </Badge>
          </div>
        </div>
      </div>
      
      {/* Decorative Branding Watermark */}
      <div className="absolute right-12 rtl:right-auto rtl:left-12 bottom-4 opacity-20 dark:opacity-[0.03] text-on-surface pointer-events-none select-none">
        <Typography.Headline className="text-8xl font-serif italic leading-none whitespace-nowrap">
          {t("title")}
        </Typography.Headline>
      </div>
    </div>
  );
}

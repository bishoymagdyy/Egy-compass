"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle, 
  ShieldCheck, 
  X, 
  History, 
  UserPlus 
} from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { cn } from "@/src/utils/cn";

export function UserActivityTimeline({ activityLedger, pagination, onPageChange }) {
  const t = useTranslations("Users.profile");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Typography.Body className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-80 dark:opacity-50 text-on-surface">
          {t("activity_history")}
        </Typography.Body>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 disabled:opacity-20"
            onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
            disabled={!pagination.hasPrevPage}
          >
            <ChevronLeft size={16} />
          </Button>
          <Typography.Body className="text-[10px] font-mono opacity-80 dark:opacity-50 text-on-surface w-12 text-center">
            {pagination.page} / {pagination.totalPages || 1}
          </Typography.Body>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 disabled:opacity-20"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={!pagination.hasNextPage}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Timeline List */}
      <div className="relative space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-outline-variant/30 dark:before:bg-outline-variant/10">
        {activityLedger.length === 0 ? (
          <Typography.Body className="text-sm opacity-70 dark:opacity-40 italic ml-8">
            {t("no_events")}
          </Typography.Body>
        ) : (
          activityLedger.map((log, i) => (
            <div 
              key={log._id} 
              className="relative flex items-start gap-3 animate-in slide-in-from-left-4 duration-500" 
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={cn(
                "w-6 h-6 rounded-lg bg-surface-container items-center justify-center flex z-10 shrink-0 text-on-surface/80 dark:text-on-surface/50",
                log.action === 'USER_SUSPENDED' ? "bg-error/10 text-error" : 
                log.action === 'USER_UNSUSPENDED' ? "bg-emerald-500/10 text-emerald-500" : ""
              )}>
                {getActionIcon(log.action)}
              </div>
              <div>
                <Typography.Body className="text-sm font-semibold leading-none mb-0.5">
                  {getActionLabel(t, log.action)} 
                  {log.adminId && <span className="opacity-80 dark:opacity-50 font-normal text-on-surface"> by {log.adminId.firstName}</span>}
                </Typography.Body>
                <Typography.Body className="text-[10px] font-mono opacity-80 dark:opacity-50 text-on-surface">
                  {new Date(log.createdAt).toLocaleString()}
                </Typography.Body>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function getActionIcon(action) {
  switch (action) {
    case 'USER_SUSPENDED': return <AlertTriangle size={12} />;
    case 'USER_UNSUSPENDED': return <ShieldCheck size={12} />;
    case 'USER_DEACTIVATED': return <X size={12} />;
    case 'GUIDE_APPROVED': return <ShieldCheck size={12} />;
    case 'EMAIL_VERIFIED': return <History size={12} />;
    default: return <UserPlus size={12} />;
  }
}

function getActionLabel(t, action) {
  switch (action) {
    case 'USER_SUSPENDED': return t('actions.suspended');
    case 'USER_UNSUSPENDED': return t('actions.unsuspended');
    case 'USER_DEACTIVATED': return t('actions.deactivated');
    case 'GUIDE_APPROVED': return t('actions.upgraded');
    case 'EMAIL_VERIFIED': return t('actions.verified');
    default: return t('actions.joined_system');
  }
}

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { useUser } from "../../hooks/useUser";
import { UserHeader } from "./UserHeader";
import { UserStats } from "./UserStats";
import { UserPrimaryInfo } from "./UserPrimaryInfo";
import { UserActivityTimeline } from "./UserActivityTimeline";
import { UserLoadingView, UserErrorView } from "./UserStatusViews";

/**
 * User Profile Modal
 * A modularized, localized view for deep diving into user history.
 */
export function UserDetailModal({ isOpen, onClose, userId }) {
  const [activityPage, setActivityPage] = useState(1);

  // Fetch detailed user info
  const { data, isLoading, isError, refetch } = useUser(userId, { 
    activityPage, 
    activityLimit: 4 
  });

  if (!isOpen) return null;

  const user = data?.user;
  const activityLedger = data?.activityLedger || [];
  const pagination = data?.pagination || {};
  const stats = data?.stats || {};

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-surface-container-lowest border border-outline-variant/30 rounded-[2.5rem] shadow-[0_32px_128px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 fade-in slide-in-from-bottom-8 duration-500 ease-out flex flex-col max-h-[90vh]">
        
        {/* Close Button UI */}
        <button
          onClick={onClose}
          className="absolute top-8 right-8 rtl:right-auto rtl:left-8 z-[20] p-3 rounded-2xl bg-surface-container-highest/20 hover:bg-surface-container-highest transition-colors text-on-surface/40 hover:text-on-surface"
        >
          <X size={20} />
        </button>

        {isLoading ? (
          <UserLoadingView />
        ) : isError ? (
          <UserErrorView onRetry={() => refetch()} />
        ) : (
          <div className="flex flex-col overflow-y-auto custom-scrollbar">
            {/* 1. Header Identity Banner */}
            <UserHeader user={user} />

            {/* 2. Content Sections */}
            <div className="p-8 sm:p-12 pt-8 sm:pt-10">
              {/* Stats Highlights */}
              <UserStats user={user} stats={stats} />

              {/* Discovery Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-12">
                {/* Primary Records (40%) */}
                <UserPrimaryInfo user={user} />

                {/* Activity History (60%) */}
                <UserActivityTimeline 
                  activityLedger={activityLedger} 
                  pagination={pagination}
                  onPageChange={setActivityPage}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

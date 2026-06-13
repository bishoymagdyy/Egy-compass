"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { GuideTable } from "./GuideTable";
import { GuideFilterBar } from "./GuideFilterBar";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import { Typography } from "@/src/components/shared/ui/Typography";
import { usePendingGuides, useApproveGuide, useRejectGuide } from "../../hooks/useGuides";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";

export function PendingApplications() {
  const t = useTranslations("Guides");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  
  // Dialog States
  const [approveDialog, setApproveDialog] = useState({ isOpen: false, profileId: null });
  const [rejectDialog, setRejectDialog] = useState({ isOpen: false, profileId: null });
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = usePendingGuides({ page, limit: 10, search });
  const approveMutation = useApproveGuide();
  const rejectMutation = useRejectGuide();

  // Handlers
  const handleApprove = async () => {
    if (!approveDialog.profileId) return;
    await approveMutation.mutateAsync(approveDialog.profileId);
    setApproveDialog({ isOpen: false, profileId: null });
  };

  const handleReject = async () => {
    if (!rejectDialog.profileId || rejectReason.length < 10) return;
    await rejectMutation.mutateAsync({ profileId: rejectDialog.profileId, reason: rejectReason });
    setRejectDialog({ isOpen: false, profileId: null });
    setRejectReason("");
  };

  const guides = data?.results || [];
  const pagination = data?.pagination || { totalPages: 1, page: 1, totalResults: 0 };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <Typography.Headline level={4} className="text-on-surface">
            {t("tabs.pending")}
          </Typography.Headline>
          <Typography.Body className="text-on-surface-variant/70 text-sm mt-1">
            {t("stats.total_queue")}: <span className="font-mono text-tertiary">{pagination.totalResults}</span>
          </Typography.Body>
        </div>
        <div className="mt-4 sm:mt-0 w-full sm:w-auto">
          <GuideFilterBar searchQuery={search} onSearchChange={(val) => { setSearch(val); setPage(1); }} />
        </div>
      </div>

      <div className="flex-grow flex flex-col bg-surface-container-low rounded-xl border border-outline-variant/10 shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center items-center flex-1"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
        ) : (
          <>
            <GuideTable 
              guides={guides} 
              variant="pending" 
              onApprove={(id) => setApproveDialog({ isOpen: true, profileId: id })}
              onReject={(id) => setRejectDialog({ isOpen: true, profileId: id })}
            />
            {!isLoading && guides.length > 0 && (
              <TablePaginationFooter 
                pagination={pagination} 
                onPageChange={setPage} 
                itemNameKey="table.guides"
                namespace="Guides"
              />
            )}
          </>
        )}
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={approveDialog.isOpen}
        onClose={() => setApproveDialog({ isOpen: false, profileId: null })}
        onConfirm={handleApprove}
        title={t("dialogs.approve_title")}
        message={t("dialogs.approve_desc")}
        confirmText={t("actions.approve")}
        cancelText={t("Common.cancel")}
        variant="primary"
        isLoading={approveMutation.isPending}
      />

      <ConfirmationDialog
        isOpen={rejectDialog.isOpen}
        onClose={() => { setRejectDialog({ isOpen: false, profileId: null }); setRejectReason(""); }}
        onConfirm={handleReject}
        title={t("dialogs.reject_title")}
        message={t("dialogs.reject_desc")}
        confirmText={t("actions.reject")}
        cancelText={t("Common.cancel")}
        variant="danger"
        isLoading={rejectMutation.isPending}
      >
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-on-surface/70 uppercase tracking-wider">{t("dialogs.reason_label")}</label>
          <textarea 
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder={t("dialogs.reason_placeholder")}
            className="w-full min-h-[100px] p-3 rounded-xl bg-surface-container/50 border border-outline-variant/30 text-sm focus:outline-none focus:ring-1 focus:ring-error focus:border-error resize-none"
          />
        </div>
      </ConfirmationDialog>
    </div>
  );
}

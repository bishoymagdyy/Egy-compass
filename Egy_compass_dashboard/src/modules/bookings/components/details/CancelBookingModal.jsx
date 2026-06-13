"use client";

import React, { useState } from "react";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import { Typography } from "@/src/components/shared/ui/Typography";
import { AlertCircle } from "lucide-react";

export function CancelBookingModal({ isOpen, onClose, onConfirm, isCancelling, t }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (reason.trim().length < 10) {
      setError(t("validation.reason_length", { defaultValue: "Please provide a reason (minimum 10 characters)" }));
      return;
    }
    onConfirm(reason);
  };

  const handleClose = () => {
    if (!isCancelling) {
      setReason("");
      setError("");
      onClose();
    }
  };

  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onClose={handleClose}
      onConfirm={handleConfirm}
      title={t("cancel_modal.title", { defaultValue: "Cancel Booking" })}
      message={t("cancel_modal.description", { defaultValue: "Are you sure you want to cancel this booking? This action cannot be undone and will notify all involved parties. Please provide a clear reason for cancellation." })}
      confirmText={t("cancel_modal.btn_confirm", { defaultValue: "Confirm Cancellation" })}
      cancelText={t("cancel_modal.btn_keep", { defaultValue: "Keep Booking" })}
      variant="outline"
      isLoading={isCancelling}
    >
      <div className="flex flex-col gap-2 mt-4">
        <label className="text-sm font-medium text-on-surface/80 flex justify-between">
          {t("cancel_modal.reason_label", { defaultValue: "Cancellation Reason" })}
          <span className="text-xs text-on-surface/40 font-mono">
            {reason.length} {t("cancel_modal.chars", { defaultValue: "chars" })}
          </span>
        </label>
        <textarea
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError("");
          }}
          placeholder={t("cancel_modal.reason_placeholder", { defaultValue: "e.g. Requested by user due to schedule conflict..." })}
          className="w-full min-h-[120px] rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-3 text-sm text-on-surface placeholder:text-on-surface/30 focus:border-error focus:ring-1 focus:ring-error transition-all resize-none"
          disabled={isCancelling}
        />
        {error && (
          <Typography.Body className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {error}
          </Typography.Body>
        )}
      </div>
    </ConfirmationDialog>
  );
}

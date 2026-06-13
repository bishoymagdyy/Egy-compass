"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { X, Flag } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { useFlagReview } from "../hooks/useReviews";

export function FlagReviewModal({ isOpen, onClose, reviewId, onSuccess }) {
  const t = useTranslations("Explore.Reviews");
  const [reason, setReason] = useState("");

  const { mutate: flagReview, isPending } = useFlagReview({
    onSuccess: (data) => {
      onSuccess?.(data);
      handleClose();
    }
  });

  if (!isOpen) return null;

  const handleClose = () => {
    setReason("");
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) return;
    
    flagReview({ reviewId, reason });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />
      
      <div 
        className="relative w-full max-w-md bg-surface-container-lowest border border-outline-variant/20 rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center shrink-0">
              <Flag size={20} className="text-warning" />
            </div>
            <div>
              <Typography.Headline level={3} className="font-black text-on-surface text-lg">
                {t("flag_title")}
              </Typography.Headline>
              <Typography.Body className="text-sm text-on-surface-variant">
                {t("flag_desc")}
              </Typography.Body>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t("flag_reason_placeholder")}
                className="w-full min-h-[100px] p-4 bg-surface-container-low border border-outline-variant/20 rounded-2xl text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-warning/50 focus:ring-1 focus:ring-warning/50 resize-none transition-all"
              />
              <span className="text-[10px] text-on-surface-variant/50 self-end">
                {reason.length < 5 ? "Minimum 5 characters" : `${reason.length} characters`}
              </span>
            </div>

            <div className="flex gap-3 mt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
                className="flex-1"
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-warning hover:bg-warning/90 text-on-primary"
                disabled={reason.trim().length < 5 || isPending}
                isLoading={isPending}
              >
                {t("flag_submit")}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

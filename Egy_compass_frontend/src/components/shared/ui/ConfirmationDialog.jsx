"use client";

import React, { useEffect } from "react";
import { X, AlertTriangle, ShieldCheck } from "lucide-react";
import { Typography } from "./Typography";
import { Button } from "./Button";
import { cn } from "@/src/utils/cn";

/**
 * ConfirmationDialog - "The Curator's Verdict"
 * 
 * A high-fidelity, centered modal for critical decision points.
 * Features the signature Gilded Curator aesthetic with smooth animations.
 */
export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading = false,
  children
}) {
  // Close on ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDanger = variant === "danger";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Dialog Container */}
      <div className="relative w-full max-w-md bg-surface-container-lowest border border-outline-variant/30 rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 fade-in slide-in-from-bottom-8 duration-500 ease-out">

        {/* Header Decor */}
        <div className={cn(
          "h-1.5 w-full"
        )} />

        <div className="p-6 sm:p-8">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-xl hover:bg-surface-container-highest transition-colors text-on-surface/40 hover:text-on-surface"
          >
            <X size={18} />
          </button>

          {/* Icon Section */}
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 animate-in slide-in-from-bottom-2 duration-700 delay-100",
            isDanger ? "bg-error/10 text-error" : "bg-primary/10 text-primary"
          )}>
            {isDanger ? (
              <AlertTriangle size={32} strokeWidth={1.5} />
            ) : (
              <ShieldCheck size={32} strokeWidth={1.5} />
            )}
          </div>

          {/* Content */}
          <div className="space-y-2 mb-8">
            <Typography.Headline level={3} className="text-2xl font-serif italic text-on-surface">
              {title}
            </Typography.Headline>
            <Typography.Body className="text-on-surface-variant/70 leading-relaxed">
              {message}
            </Typography.Body>
            {children && <div className="mt-4">{children}</div>}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 mt-4">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 rounded-2xl border-outline-variant/20 hover:bg-surface-container-highest transition-all duration-300 text-xs sm:text-sm tracking-widest whitespace-normal h-auto py-4"
            >
              {cancelText}
            </Button>
            <Button
              variant="default" // Default is the gold-gradient, we may override for danger
              onClick={onConfirm}
              isLoading={isLoading}
              className={cn(
                "flex-1 rounded-2xl transition-all duration-300 text-xs sm:text-sm tracking-widest whitespace-normal h-auto py-4 leading-tight",
                isDanger ? "bg-error hover:bg-error/90 text-on-error shadow-error/20 hover:shadow-error/40 brightness-100" : ""
              )}
            >
              {confirmText}
            </Button>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="px-8 py-3 bg-surface-container-low/30 border-t border-outline-variant/5">
          <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-center text-on-surface-variant/30 leading-none italic">
            Egy Compass Heritage Protocol
          </p>
        </div>
      </div>
    </div>
  );
}

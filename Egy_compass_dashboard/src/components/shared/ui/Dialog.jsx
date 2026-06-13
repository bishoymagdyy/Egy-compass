"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { Typography } from "./Typography";
import { cn } from "@/src/utils/cn";

/**
 * Dialog
 * 
 * A reusable modal component for complex forms and content.
 * Follows the established design language with smooth animations.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  className
}) {
  // Close on ESC key
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog Container */}
      <div className={cn(
        "relative w-full max-w-2xl max-h-[90vh] bg-surface-container-lowest border border-outline-variant/30 rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.5)] animate-in zoom-in-95 fade-in slide-in-from-bottom-8 duration-500 ease-out flex flex-col overflow-hidden",
        className
      )}>
        {/* Header Decor */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

        {/* Header */}
        <div className="px-6 py-5 sm:px-8 sm:py-6 flex justify-between items-center border-b border-outline-variant/10">
          {title && (
            <Typography.Headline level={3} className="text-xl font-serif italic text-on-surface m-0">
              {title}
            </Typography.Headline>
          )}
          <button
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-xl hover:bg-surface-container-highest transition-colors text-on-surface/40 hover:text-on-surface -mr-2"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

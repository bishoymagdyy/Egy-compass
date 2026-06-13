"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../../utils/cn";
import { Typography } from "./Typography";

export function BottomSheet({ 
  children, 
  trigger, 
  title, 
  isOpen, 
  onOpenChange,
  className 
}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  const isControlled = isOpen !== undefined;
  const currentIsOpen = isControlled ? isOpen : internalIsOpen;

  const handleOpen = () => {
    if (isControlled && onOpenChange) onOpenChange(true);
    else setInternalIsOpen(true);
  };

  const handleClose = () => {
    if (isControlled && onOpenChange) onOpenChange(false);
    else setInternalIsOpen(false);
  };

  // Prevent scrolling on body when open
  useEffect(() => {
    if (currentIsOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [currentIsOpen]);

  return (
    <>
      {/* Trigger Bar (Collapsed State) */}
      {!currentIsOpen && trigger && (
        <div 
          className="fixed bottom-0 inset-x-0 mx-auto max-w-md z-40 bg-background border-t border-outline-variant/30 p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] lg:hidden transition-transform duration-300 translate-y-0"
          onClick={handleOpen}
        >
          {trigger}
        </div>
      )}

      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          currentIsOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={handleClose}
      />

      {/* Sheet Content */}
      <div 
        className={cn(
          "fixed inset-x-0 bottom-0 mx-auto max-w-md z-50 bg-background border-t border-outline-variant/20 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] flex flex-col lg:hidden max-h-[90vh]",
          currentIsOpen ? "translate-y-0" : "translate-y-full",
          className
        )}
      >
        {/* Handle & Header */}
        <div className="flex-shrink-0 flex flex-col items-center pt-3 pb-4 px-6 border-b border-outline-variant/10">
          <div className="w-12 h-1.5 rounded-full bg-outline-variant/30 mb-4" />
          <div className="w-full flex items-center justify-between">
            <Typography.Headline level={3} className="text-xl font-bold">
              {title}
            </Typography.Headline>
            <button 
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 custom-scrollbar">
          {children}
        </div>
      </div>
    </>
  );
}

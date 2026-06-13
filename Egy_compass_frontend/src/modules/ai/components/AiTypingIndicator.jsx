"use client";

import React from "react";
import { Bot } from "lucide-react";

export default function AiTypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
        <img src="/tut-avatar-cropped.png" alt="Tut" className="w-full h-full object-contain p-1" />
      </div>
      <div className="bg-surface-container-high border border-outline-variant/20 rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex gap-1.5 items-center h-4">
          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" />
        </div>
      </div>
    </div>
  );
}

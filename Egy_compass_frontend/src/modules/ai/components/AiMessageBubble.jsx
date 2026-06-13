"use client";

import React from "react";
import { Bot } from "lucide-react";
import AiTypingIndicator from "./AiTypingIndicator";
import AiMessageText from "./AiMessageText";
import AiItineraryReceipt from "./AiItineraryReceipt";

/**
 * Renders a single chat message bubble.
 * Uses atomic components for text parsing and receipt rendering.
 */
export default function AiMessageBubble({ message, isTyping }) {
  const isUser = message?.role === "user";

  if (isTyping) {
    return <AiTypingIndicator />;
  }

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="bg-primary text-on-primary rounded-2xl rounded-br-sm px-4 py-3 max-w-[80%]">
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2 max-w-[85%]">
      {/* Bot Avatar */}
      <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
        <img src="/tut-avatar-cropped.png" alt="Tut" className="w-full h-full object-contain p-1" />
      </div>
      
      {/* Bubble Container */}
      <div
        className={`bg-surface-container-high border rounded-2xl rounded-bl-sm px-4 py-3 w-full ${
          message.isError
            ? "border-error/30 bg-error/5"
            : "border-outline-variant/20"
        }`}
      >
        {/* Text Content */}
        <div className={`space-y-1 ${message.isError ? "text-error" : "text-on-surface"}`}>
          <AiMessageText content={message.content} />
        </div>

        {/* Optional Itinerary Receipt Mini Card */}
        {message.itineraryReceipt && (
          <AiItineraryReceipt receipt={message.itineraryReceipt} />
        )}
      </div>
    </div>
  );
}

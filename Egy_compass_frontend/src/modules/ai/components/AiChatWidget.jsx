"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bot, X, Minimize2, Maximize2, Trash2, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useAiChat } from "../hooks/useAiChat";
import AiMessageBubble from "./AiMessageBubble";
import AiChatInput from "./AiChatInput";
import { useAiStore } from "../../../stores/aiStore";

export default function AiChatWidget() {
  const t = useTranslations("AiChat.widget");
  const pathname = usePathname();
  const isDetailPage = pathname && /\/(explore)\/[^/]+/.test(pathname);
  const { isChatOpen, closeChat, toggleChat } = useAiStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef(null);
  const { messages, sendMessage, isLoading, clearChat } = useAiChat();

  // Auto-scroll to latest message
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isChatOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && isChatOpen) closeChat();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isChatOpen, closeChat]);

  return (
    <>
      {/* ── Chat Panel ── */}
      {isChatOpen && (
        <div
          className={`fixed z-[200] flex flex-col bg-surface-container shadow-2xl shadow-black/30 border border-outline-variant/20 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 ${isFullscreen
              ? "inset-0 rounded-none"
              : "bottom-20 max-h-[75vh] w-[calc(100vw-2rem)] sm:w-[420px] rounded-2xl ltr:right-4 ltr:sm:right-6 rtl:left-4 rtl:sm:left-6"
            }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/20 bg-surface-container-high rounded-t-2xl shrink-0 gap-2">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
                <img src="/tut-avatar-cropped.png" alt="Tut" className="w-full h-full object-contain p-1" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate">{t("title")}</p>
                <p className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest truncate">
                  {t("subtitle")}
                </p>
              </div>
              {/* Live indicator */}
              <div className="flex items-center gap-1 ml-1 rtl:ml-0 rtl:mr-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[9px] text-green-600 dark:text-green-400 font-mono uppercase tracking-widest">{t("live")}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={clearChat}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-error transition-colors"
                title={t("clear_chat")}
              >
                <Trash2 size={13} />
              </button>
              <button
                onClick={() => setIsFullscreen((v) => !v)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-variant transition-colors"
                title={isFullscreen ? t("minimize") : t("fullscreen")}
              >
                {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
              <button
                onClick={closeChat}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-variant transition-colors"
                title={t("close")}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
            {messages.map((msg, i) => (
              <AiMessageBubble key={i} message={msg} />
            ))}
            {isLoading && <AiMessageBubble isTyping />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <AiChatInput onSend={sendMessage} disabled={isLoading} />
        </div>
      )}

      {/* ── Floating Action Button (FAB) ── */}
      {!isChatOpen && (
        <button
          onClick={toggleChat}
          className={`fixed ${isDetailPage ? "bottom-24" : "bottom-6"} md:bottom-6 ltr:right-6 rtl:left-6 z-[200] w-14 h-14 rounded-full shadow-xl shadow-primary/30 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 bg-primary text-on-primary hover:bg-primary/90 group cursor-pointer`}
          aria-label={t("open_chat")}
        >
          {/* Tooltip */}
          <div className="absolute ltr:right-[120%] rtl:left-[120%] top-1/2 -translate-y-1/2 px-3 py-2 bg-background text-on-background text-sm font-bold rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 whitespace-nowrap pointer-events-none border border-outline-variant/50 z-50">
            {t("tooltip_companion")}
            {/* Tooltip Arrow */}
            <div className="absolute top-1/2 -translate-y-1/2 ltr:-right-[5px] rtl:-left-[5px] w-2.5 h-2.5 bg-background rotate-45 border-outline-variant/50 ltr:border-t ltr:border-r rtl:border-b rtl:border-l" />
          </div>

          <div className="relative w-full h-full flex items-center justify-center">
            <img src="/tut-avatar-cropped.png" alt="Tut" className="w-full h-full object-contain p-2.5 drop-shadow-md" />
            <Sparkles
              size={12}
              className="absolute top-1 right-1 text-amber-300 fill-amber-300 drop-shadow-sm"
            />
          </div>
        </button>
      )}

    </>
  );
}

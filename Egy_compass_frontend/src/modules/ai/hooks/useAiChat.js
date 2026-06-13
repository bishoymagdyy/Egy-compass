"use client";

import { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { aiService } from "../services/ai.service";
import { useAiStore } from "../../../stores/aiStore";

/**
 * Manages ephemeral AI chat state (not server-cached).
 * Returns messages array, a send function, loading flag, and clear.
 */
export function useAiChat() {
  const t = useTranslations("AiChat.widget");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: t("greeting"),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const activeItineraryId = useAiStore((state) => state.activeItineraryId);
  const queryClient = useQueryClient();

  // Build history in the format the API expects (excluding the initial greeting)
  const historyRef = useRef([]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    const userMessage = { role: "user", content: text.trim() };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { reply, itineraryReceipt } = await aiService.sendMessage(
        text.trim(),
        historyRef.current,
        activeItineraryId
      );

      const assistantMessage = { role: "assistant", content: reply, itineraryReceipt };
      setMessages((prev) => [...prev, assistantMessage]);

      if (itineraryReceipt?.id) {
        // If an update occurred, invalidate queries so the drawer refreshes automatically
        queryClient.invalidateQueries(["itinerary", itineraryReceipt.id]);
        queryClient.invalidateQueries(["my_itineraries"]);
      }

      // Keep history in sync for next request
      historyRef.current = [
        ...historyRef.current,
        userMessage,
        assistantMessage,
      ];
    } catch (error) {
      const errorText =
        error?.response?.status === 429
          ? t("error_busy")
          : t("error_general");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: errorText, isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, t]);

  const clearChat = useCallback(() => {
    historyRef.current = [];
    setMessages([
      {
        role: "assistant",
        content: t("greeting"),
      },
    ]);
  }, [t]);

  return { messages, sendMessage, isLoading, clearChat };
}

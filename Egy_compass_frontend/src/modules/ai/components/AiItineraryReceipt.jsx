"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Map, ArrowRight, CreditCard } from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";
import { useAiStore } from "../../../stores/aiStore";

export default function AiItineraryReceipt({ receipt }) {
  const t = useTranslations("AiChat.receipt");
  const router = useRouter();
  const { closeChat } = useAiStore();

  if (!receipt) return null;

  return (
    <div className="mt-3 p-3 rounded-xl border border-outline-variant/30 bg-surface-container flex flex-col gap-3 shadow-sm hover:border-primary/30 transition-colors">
      <div className="flex items-center gap-3">
        {/* Thumbnail Atom (inline for now) */}
        <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex-shrink-0 flex items-center justify-center overflow-hidden">
          {receipt.thumbnail ? (
            <img src={receipt.thumbnail} alt={receipt.title} className="w-full h-full object-cover" />
          ) : (
            <Map size={20} className="text-primary" />
          )}
        </div>
        
        {/* Title and Price */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-on-surface truncate">{receipt.title}</h4>
          <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
            <span>{t("total_est_price")}:</span>
            <span className="font-semibold text-primary">{receipt.price} {t("currency")}</span>
          </p>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => {
            closeChat();
            router.push(`/itineraries/${receipt.id}`);
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-surface hover:bg-surface-variant text-on-surface text-xs font-semibold transition-colors border border-outline-variant/30"
        >
          <span>{t("view_edit_cta")}</span>
          <ArrowRight size={14} />
        </button>
        <button
          onClick={() => {
            closeChat();
            router.push(`/checkout/itinerary/${receipt.id}`);
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary hover:bg-primary/90 text-on-primary text-xs font-semibold transition-colors shadow-sm"
        >
          <span>Checkout</span>
          <CreditCard size={14} />
        </button>
      </div>
    </div>
  );
}

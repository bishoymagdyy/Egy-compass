"use client";

import React, { useEffect } from "react";
import { X, Map, Calendar, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAiStore } from "../../../stores/aiStore";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../../lib/axios";

export default function ItinerarySideDrawer() {
  const t = useTranslations("AiChat.drawer");
  const { isDrawerOpen, activeItineraryId, closeDrawer } = useAiStore();

  const { data: response, isLoading, isError } = useQuery({
    queryKey: ["itinerary", activeItineraryId],
    queryFn: async () => {
      const res = await api.get(`/itineraries/${activeItineraryId}`);
      return res.data;
    },
    enabled: !!activeItineraryId && isDrawerOpen,
  });

  const itinerary = response?.data;

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && isDrawerOpen) closeDrawer();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 z-[150] bg-black/20 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <div className="fixed top-0 bottom-0 ltr:right-0 rtl:left-0 w-full sm:w-[400px] z-[160] bg-surface-container border-l border-outline-variant/20 shadow-2xl animate-in slide-in-from-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-outline-variant/20 bg-surface-container-high shrink-0">
          <div className="flex items-center gap-2">
            <Map className="text-primary" size={20} />
            <h3 className="font-bold text-on-surface">{t("title")}</h3>
          </div>
          <button
            onClick={closeDrawer}
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-error transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {!activeItineraryId ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-on-surface-variant gap-4 opacity-70">
              <Map size={48} className="text-outline" />
              <p>{t("empty_state")}</p>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-primary">
              <Loader2 className="animate-spin" size={32} />
            </div>
          ) : isError || !itinerary ? (
            <div className="p-4 rounded-xl bg-error/10 text-error text-center text-sm border border-error/20">
              Could not load itinerary data.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Trip Header */}
              <div>
                <h2 className="text-xl font-black text-primary mb-2">{itinerary.title}</h2>
                <p className="text-sm text-on-surface-variant leading-relaxed">{itinerary.description}</p>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface p-3 rounded-xl border border-outline-variant/20">
                  <p className="text-[10px] uppercase font-mono tracking-widest text-on-surface-variant mb-1">Total Est. Price</p>
                  <p className="text-lg font-bold text-on-surface">{itinerary.totalEstimatedPrice} EGP</p>
                </div>
                <div className="bg-surface p-3 rounded-xl border border-outline-variant/20">
                  <p className="text-[10px] uppercase font-mono tracking-widest text-on-surface-variant mb-1">Duration</p>
                  <p className="text-lg font-bold text-on-surface">{itinerary.totalDays} Days</p>
                </div>
              </div>

              {/* Items / Landmarks */}
              <div>
                <h4 className="text-sm font-bold text-on-surface mb-3 flex items-center gap-2">
                  <Calendar size={16} className="text-primary" />
                  Trip Stops
                </h4>
                <div className="space-y-3">
                  {itinerary.items?.map((item, index) => (
                    <div key={item._id || index} className="flex gap-3 items-start p-3 rounded-xl bg-surface border border-outline-variant/10">
                      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-on-surface truncate">
                          {item.landmarkId?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-on-surface-variant flex items-center gap-2 mt-1">
                          <span>{item.durationMinutes} mins</span>
                          <span>•</span>
                          <span>{item.estimatedPrice} EGP</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

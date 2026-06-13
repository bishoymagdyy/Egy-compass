"use client";

import React, { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X, PlusCircle, ListPlus, MapPin, Check, Loader2, BookOpen, Lock,
  ChevronLeft, ChevronRight, Clock
} from "lucide-react";
import { itineraryService } from "@/src/modules/home/services/itinerary.service";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { cn } from "@/src/utils/cn";
import { useAuthStore } from "@/src/stores/authStore";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";


// ─── Helpers ─────────────────────────────────────────────────────────────────
const getTomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

// ─── Main Modal ──────────────────────────────────────────────────────────────

export default function AddToItineraryModal({ landmark, preselectedDate, preselectedTime, onClose }) {
  const t = useTranslations("Explore.Modal");
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  const [mode, setMode] = useState("list");
  const [selectedId, setSelectedId] = useState(null);
  const [newTitle, setNewTitle] = useState(`My Trip to ${landmark.name}`);
  const [successId, setSuccessId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["my_itineraries", "Draft"],
    queryFn: () => itineraryService.getMyItineraries({ status: "Draft", limit: 50 }),
    enabled: isAuthenticated,
    retry: false,
  });

  const itineraries = data?.results || [];

  const addMutation = useMutation({
    mutationFn: ({ itinerary }) =>
      itineraryService.addToItinerary({
        itineraryId: itinerary._id,
        currentItems: itinerary.items || [],
        landmarkId: landmark._id,
        date: preselectedDate,
        time: preselectedTime,
      }),
    onSuccess: (_, { itinerary }) => {
      queryClient.invalidateQueries({ queryKey: ["my_itineraries"] });
      queryClient.invalidateQueries({ queryKey: ["itineraries", "mine"] });
      queryClient.invalidateQueries({ queryKey: ["itinerary"] });
      setSuccessId(itinerary._id);
      setTimeout(onClose, 1200);
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      itineraryService.createItinerary({
        title: newTitle.trim(),
        landmarkId: landmark._id,
        date: preselectedDate,
        time: preselectedTime,
      }),
    onSuccess: (newItinerary) => {
      queryClient.invalidateQueries({ queryKey: ["my_itineraries"] });
      queryClient.invalidateQueries({ queryKey: ["itineraries", "mine"] });
      queryClient.invalidateQueries({ queryKey: ["itinerary"] });
      setSuccessId(newItinerary._id);
      setTimeout(onClose, 1200);
    },
  });

  const isSubmitting = addMutation.isPending || createMutation.isPending;
  const mutationError = addMutation.error || createMutation.error;

  const handleAdd = () => {
    const itinerary = itineraries.find((i) => i._id === selectedId);
    if (itinerary) addMutation.mutate({ itinerary });
  };

  // ── Backdrop + Panel ────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

      {/* Glass Panel */}
      <div className="relative z-10 w-full max-w-md flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 rounded-3xl border border-white/10 shadow-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >

        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors">
          <X size={15} />
        </button>

        {/* ── Unauthenticated ── */}
        {!isAuthenticated && (
          <div className="flex flex-col items-center gap-5 py-12 text-center px-8">
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
              <Lock size={22} className="text-white/50" />
            </div>
            <div>
              <p className="font-headline text-xl font-bold text-white">{t("signin_required")}</p>
              <Typography.Body className=" text-sm text-white/50 mt-1">{t("signin_desc")}</Typography.Body>
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 font-mono text-[10px] uppercase tracking-widest font-bold text-white/70 transition-colors">
                Cancel
              </button>
              <Link href="/login" onClick={onClose} className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-primary/90 transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        )}

        {/* ── Authenticated ── */}
        {isAuthenticated && (
          <>
            {/* Header */}
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-center gap-3 mb-1 pr-8">
                <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/20 flex items-center justify-center">
                  <ListPlus size={16} className="text-primary" />
                </div>
                <div>
                  <Typography.Headline level={2} className=" text-lg font-black text-white">{t("add_to_itinerary")}</Typography.Headline>
                  <p className="font-mono text-[10px] text-white/40 uppercase tracking-widest truncate max-w-[220px]">
                    {landmark.name}
                  </p>
                </div>
              </div>
            </div>

            {/* ── Date & Time Section ── */}
            <div className="px-6 py-4 bg-white/5 border-y border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <Clock size={14} className="text-primary" />
                 <Typography.HeaderMono className="text-[10px] uppercase text-white/70">
                   {preselectedDate ? new Date(preselectedDate).toLocaleDateString() : "No Date"}
                 </Typography.HeaderMono>
              </div>
              <Typography.HeaderMono className="text-[10px] uppercase text-white/70 font-bold bg-white/10 px-2 py-1 rounded-md">
                 {preselectedTime}
              </Typography.HeaderMono>
            </div>

            {/* ── Tabs ── */}
            <div className="px-6 pt-4 flex gap-1">
              {[
                { id: "list", label: t("my_trips"), icon: BookOpen },
                { id: "create", label: t("create_new"), icon: PlusCircle },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setMode(id); setSelectedId(null); setSuccessId(null); }}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-[10px] uppercase tracking-widest font-bold transition-all flex-1 justify-center",
                    mode === id
                      ? "bg-primary text-on-primary shadow-lg shadow-primary/20"
                      : "text-white/40 hover:text-white/70 hover:bg-white/5"
                  )}
                >
                  <Icon size={11} />
                  {label}
                </button>
              ))}
            </div>

            {/* ── List Mode ── */}
            {mode === "list" && (
              <div className="px-6 pb-2 pt-4 min-h-[100px] max-h-[220px] overflow-y-auto flex flex-col gap-2">
                {isLoading && [1, 2].map(i => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}

                {!isLoading && itineraries.length === 0 && (
                  <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <BookOpen size={28} className="text-white/15" />
                    <Typography.Body className=" text-sm text-white/40">{t("no_trips")}</Typography.Body>
                    <button onClick={() => setMode("create")} className="font-mono text-[10px] uppercase tracking-widest text-primary hover:underline">
                      Create one →
                    </button>
                  </div>
                )}

                {!isLoading && itineraries.map((itin) => {
                  const isSuccess = successId === itin._id;
                  const isSelected = selectedId === itin._id;
                  return (
                    <button
                      key={itin._id}
                      onClick={() => !isSuccess && setSelectedId(itin._id)}
                      disabled={isSuccess}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                        isSuccess ? "border-success/30 bg-success/5 cursor-default"
                          : isSelected ? "border-primary/40 bg-primary/10"
                          : "border-white/5 bg-white/5 hover:border-white/15 hover:bg-white/8"
                      )}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white/5 border border-white/5 flex items-center justify-center">
                        {itin.coverImageUrl
                          ? <img src={itin.coverImageUrl} alt="" className="w-full h-full object-cover" />
                          : <MapPin size={14} className="text-white/20" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn("font-body text-sm font-bold truncate", isSuccess ? "text-success" : "text-white")}>
                          {itin.title}
                        </p>
                        <p className="font-mono text-[10px] text-white/30 uppercase tracking-wider">
                          {itin.items?.length || 0} {t("stops")}
                        </p>
                      </div>
                      {isSuccess
                        ? <Check size={15} className="text-success shrink-0" />
                        : <div className={cn("w-4 h-4 rounded-full border-2 shrink-0 transition-all", isSelected ? "border-primary bg-primary" : "border-white/20")} />
                      }
                    </button>
                  );
                })}
              </div>
            )}

            {/* ── Create Mode ── */}
            {mode === "create" && (
              <div className="px-6 pb-2 pt-4">
                {successId ? (
                  <div className="flex flex-col items-center gap-3 py-6 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center">
                      <Check size={22} className="text-success" />
                    </div>
                    <p className="font-headline text-base font-bold text-white">{t("success_title")}</p>
                    <Typography.Body className=" text-sm text-white/40">{landmark.name} {t("success_desc")}</Typography.Body>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">{t("trip_title")}</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder={t("trip_title_placeholder")}
                      maxLength={100}
                      className="w-full h-11 px-4 rounded-xl bg-white/10 border border-white/10 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-primary/40 transition-all"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Error */}
            {mutationError && (
              <div className="mx-6 mt-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="font-mono text-[10px] text-red-400">
                  {mutationError?.response?.data?.message || "Something went wrong. Please try again."}
                </p>
              </div>
            )}

            {/* ── Footer ── */}
            <div className="px-6 py-5 pt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 h-11 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-mono text-[10px] uppercase tracking-widest font-bold text-white/50 hover:text-white/80 transition-all"
              >
                {successId ? t("done") : t("cancel")}
              </button>
              {!successId && mode === "list" && (
                <button
                  onClick={handleAdd}
                  disabled={!selectedId || isSubmitting || !preselectedDate}
                  className="flex-1 h-11 rounded-xl bg-primary text-on-primary font-mono text-[10px] uppercase tracking-widest font-bold disabled:opacity-30 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <ListPlus size={13} />}
                  Add to Trip
                </button>
              )}
              {!successId && mode === "create" && (
                <button
                  onClick={() => createMutation.mutate()}
                  disabled={!newTitle.trim() || !preselectedDate || isSubmitting}
                  className="flex-1 h-11 rounded-xl bg-primary text-on-primary font-mono text-[10px] uppercase tracking-widest font-bold disabled:opacity-30 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <PlusCircle size={13} />}
                  Create & Add
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

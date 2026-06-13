"use client";

import React from "react";
import { Star } from "lucide-react";
import { StarRating } from "./StarRating";
import { cn } from "@/src/utils/cn";

/**
 * ReviewSummaryBar — Shared rating distribution component.
 * Shows average rating, star breakdown bars, and total count.
 *
 * Props:
 *   summary: { averageRating, totalCount, counts: { "5":N, "4":N, "3":N, "2":N, "1":N } }
 *   isLoading: boolean
 */
export function ReviewSummaryBar({ summary, isLoading, className }) {
  if (isLoading) {
    return (
      <div className={cn("flex flex-col sm:flex-row gap-6 p-6 rounded-2xl bg-surface-container border border-outline-variant/10 animate-pulse", className)}>
        <div className="flex flex-col items-center justify-center gap-2 shrink-0 min-w-[100px]">
          <div className="h-12 w-16 rounded-lg bg-surface-container-highest" />
          <div className="h-4 w-24 rounded-full bg-surface-container-highest" />
          <div className="h-3 w-16 rounded-full bg-surface-container-highest" />
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <div className="h-3 w-6 rounded bg-surface-container-highest shrink-0" />
              <div className="h-2 flex-1 rounded-full bg-surface-container-highest" />
              <div className="h-3 w-8 rounded bg-surface-container-highest shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!summary || summary.totalCount === 0) {
    return (
      <div className={cn("flex items-center justify-center p-8 rounded-2xl bg-surface-container border border-outline-variant/10", className)}>
        <p className="font-mono text-xs text-on-surface-variant/50 uppercase tracking-widest">No reviews yet</p>
      </div>
    );
  }

  const { averageRating, totalCount, counts = {} } = summary;

  return (
    <div className={cn("flex flex-col sm:flex-row gap-6 p-6 rounded-2xl bg-surface-container border border-outline-variant/10", className)}>
      {/* ── Left: Big Average ── */}
      <div className="flex flex-col items-center justify-center gap-1 shrink-0 min-w-[110px]">
        <div className="flex items-end gap-1 leading-none">
          <span className="font-headline text-5xl font-black text-on-surface">{Number(averageRating).toFixed(1)}</span>
          <span className="font-mono text-sm text-on-surface-variant mb-1.5">/ 5</span>
        </div>
        <StarRating rating={averageRating} size="sm" />
        <span className="font-mono text-[10px] text-on-surface-variant/60 uppercase tracking-widest mt-1">
          {totalCount} {totalCount === 1 ? "review" : "reviews"}
        </span>
      </div>

      {/* ── Divider (vertical on sm+) ── */}
      <div className="hidden sm:block w-px bg-outline-variant/10 self-stretch" />
      <div className="block sm:hidden h-px bg-outline-variant/10 w-full" />

      {/* ── Right: Distribution bars ── */}
      <div className="flex flex-col gap-2.5 flex-1 justify-center">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = counts[String(star)] || 0;
          const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-3">
              <div className="flex items-center gap-1 shrink-0 w-10">
                <span className="font-mono text-xs font-bold text-on-surface-variant">{star}</span>
                <Star size={10} className="fill-primary text-primary" />
              </div>
              <div className="flex-1 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-on-surface-variant/60 shrink-0 w-6 text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

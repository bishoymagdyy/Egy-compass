"use client";

import React, { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight, Users, UserPlus } from "lucide-react";
import { Link } from "../../../i18n/navigation";
import { Button } from "@/src/components/shared/ui/Button";
import { useTopGuides } from "../hooks/useGuides";
import GuideCard from "../../../components/shared/cards/GuideCard";
import { Typography } from "../../../components/shared/ui/Typography";

// ── Skeleton Loader ───────────────────────────────────────────────────────────
function GuideCardSkeleton() {
  return (
    <div className="w-[280px] shrink-0 rounded-2xl bg-surface-container border border-outline-variant/30 overflow-hidden animate-pulse">
      <div className="p-6 flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-container-highest shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 bg-surface-container-highest rounded-lg w-3/4" />
            <div className="h-3 bg-surface-container-highest rounded-lg w-1/2" />
          </div>
        </div>
        <div className="h-3 bg-surface-container-highest rounded-lg w-full" />
        <div className="h-3 bg-surface-container-highest rounded-lg w-2/3" />
        <div className="h-8 bg-surface-container-highest rounded-lg w-full mt-auto" />
      </div>
    </div>
  );
}

// ── Become a Guide CTA Card ───────────────────────────────────────────────────
function BecomeGuideCard({ t }) {
  return (
    <Link href="/guides/apply" className="group block w-[280px] shrink-0 h-full">
      <div className="relative h-full flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-primary/40 hover:border-primary bg-primary/5 hover:bg-primary/10 p-8 text-center transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 min-h-[320px]">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:border-primary transition-all duration-500 shadow-sm group-hover:shadow-primary/30 group-hover:shadow-lg">
          <UserPlus size={28} className="text-primary group-hover:text-on-primary transition-colors duration-500" />
        </div>

        <Typography.Headline level={3} className="font-headline text-xl font-black text-on-surface group-hover:text-primary transition-colors mb-3 leading-tight">
          {t("cta_title")}
        </Typography.Headline>
        <Typography.Body className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
          {t("cta_desc")}
        </Typography.Body>
        <Button
          variant="outline"
          className="gap-2 group-hover:bg-primary group-hover:text-on-primary group-hover:border-primary transition-all border-primary/30 text-primary"
        >
          {t("cta_btn")}
          <ArrowRight size={16} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
        </Button>
      </div>
    </Link>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────
export default function GuideSpotlight() {
  const t = useTranslations("Home.GuideSpotlight");
  const { data: guides = [], isLoading, isError } = useTopGuides();
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth > 768 ? 600 : 300;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Silently hide if error or no data after loading
  if (isError || (!isLoading && guides.length === 0)) return null;

  return (
    <section className="relative py-28 bg-background border-t border-outline-variant/30 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[400px] bg-primary/4 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">

        {/* ── Header ─────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">

          {/* Left */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Users size={16} className="text-primary" />
              <Typography.HeaderMono className="text-sm tracking-[0.3em] uppercase font-bold text-primary">
                {t("badge")}
              </Typography.HeaderMono>
            </div>
            <Typography.Headline level={2} className="font-headline text-4xl md:text-5xl font-black text-on-surface tracking-tight leading-tight max-w-2xl">
              {t("title")}
            </Typography.Headline>
            <Typography.Body className="font-body text-lg text-on-surface-variant mt-3 max-w-xl leading-relaxed">
              {t("subtitle")}
            </Typography.Body>
          </div>

          {/* Right: View All + Arrows */}
          <div className="flex items-center gap-6">
            <Link
              href="/guides"
              className="group flex items-center gap-2 font-label text-sm tracking-[0.15em] uppercase font-bold text-on-surface hover:text-primary transition-colors"
            >
              <span>{t("view_all")}</span>
              <ArrowRight size={18} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </Link>

            {/* Divider */}
            <div className="hidden md:block w-px h-8 bg-outline-variant" />

            {/* Scroll arrows */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                className="w-10 h-10 rounded-full border border-outline flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors"
                aria-label="Scroll left"
              >
                <ChevronLeft size={20} className="rtl:rotate-180" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="w-10 h-10 rounded-full border border-outline flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors"
                aria-label="Scroll right"
              >
                <ChevronRight size={20} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Carousel ───────────────────────────────────── */}
        <div className="relative -mx-4 px-4 md:mx-0 md:px-0">
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {isLoading ? (
              // Skeleton state
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="shrink-0 snap-start">
                  <GuideCardSkeleton />
                </div>
              ))
            ) : (
              <>
                {guides.map((guide) => (
                  <div
                    key={guide._id}
                    className="w-[280px] shrink-0 snap-start"
                  >
                    <GuideCard guide={guide} />
                  </div>
                ))}

                {/* CTA Card always at end */}
                <div className="shrink-0 snap-start">
                  <BecomeGuideCard t={t} />
                </div>
              </>
            )}
          </div>

          {/* Fade edges for mobile scroll hint */}
          <div className="absolute top-0 right-0 w-16 h-full bg-gradient-to-l from-background to-transparent md:hidden pointer-events-none" />
          <div className="absolute top-0 left-0 w-16 h-full bg-gradient-to-r from-background to-transparent md:hidden pointer-events-none" />
        </div>

      </div>
    </section>
  );
}

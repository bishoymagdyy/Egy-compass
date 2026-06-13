"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Map } from "lucide-react";
import { Link } from "../../../i18n/navigation";
import { useFeaturedItineraries } from "../hooks/useItineraries";
import ItineraryCard from "../../../components/shared/cards/ItineraryCard";
import { Typography } from "../../../components/shared/ui/Typography";
import { Button } from "../../../components/shared/ui/Button";

gsap.registerPlugin(ScrollTrigger);

// ── Skeleton Loader ───────────────────────────────────────────────────────────
function ItineraryCardSkeleton() {
  return (
    <div className="rounded-2xl bg-surface-container border border-outline-variant/30 overflow-hidden animate-pulse">
      <div className="bg-surface-container-highest h-44" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-5 bg-surface-container-highest rounded-lg w-3/4" />
        <div className="h-3 bg-surface-container-highest rounded-lg w-full" />
        <div className="h-3 bg-surface-container-highest rounded-lg w-2/3" />
        <div className="h-8 bg-surface-container-highest rounded-lg w-1/3 mt-auto" />
      </div>
    </div>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────
export default function FeaturedItineraries() {
  const t = useTranslations("Home.FeaturedItineraries");
  const { data: itineraries = [], isLoading, isError } = useFeaturedItineraries();
  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  // Animate the header and grid cells in on scroll
  useGSAP(() => {
    if (isLoading) return;

    gsap.fromTo(
      headerRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.fromTo(
      ".itinerary-card-cell",
      { opacity: 0, y: 50, scale: 0.97 },
      {
        opacity: 1, y: 0, scale: 1,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 65%",
          toggleActions: "play none none reverse",
        },
      }
    );
  }, { scope: sectionRef, dependencies: [isLoading, itineraries] });

  // Silently hide if error or no data after loading
  if (isError || (!isLoading && itineraries.length === 0)) return null;

  return (
    <section
      ref={sectionRef}
      className="relative py-28 bg-surface-container-low border-t border-outline-variant/30 overflow-hidden"
    >
      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/4 -translate-x-1/2 w-[500px] h-[500px] bg-primary/4 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">

        {/* ── Header ─────────────────────────────────────── */}
        <div ref={headerRef} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">

          {/* Left */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Map size={16} className="text-primary" />
              <Typography.HeaderMono className="text-primary font-bold">
                {t("badge")}
              </Typography.HeaderMono>
            </div>
            <Typography.Headline level={2} className="font-black text-on-surface max-w-2xl">
              {t("title")}
            </Typography.Headline>
            <Typography.Body className="mt-3 max-w-xl text-lg">
              {t("subtitle")}
            </Typography.Body>
          </div>

          {/* Right: View All */}
          <Link href="/itineraries" className="group flex items-center gap-2 shrink-0">
            <Typography.Label className="text-on-surface group-hover:text-primary transition-colors">
              {t("view_all")}
            </Typography.Label>
            <ArrowRight size={18} className="text-on-surface group-hover:text-primary rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* ── Regular Grid ─────────────────────────────────── */}
        {isLoading ? (
          // Skeleton loading state
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <ItineraryCardSkeleton />
            <ItineraryCardSkeleton />
            <ItineraryCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {itineraries.map((itinerary) => (
              <div
                key={itinerary._id}
                className="itinerary-card-cell opacity-0"
              >
                <ItineraryCard
                  itinerary={itinerary}
                  variant="default"
                />
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}

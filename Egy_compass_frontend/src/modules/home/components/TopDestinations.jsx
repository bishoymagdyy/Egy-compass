"use client";

import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "../../../i18n/navigation";
import { useTopLandmarks } from "../hooks/useLandmarks";
import LandmarkCard from "../../../components/shared/cards/LandmarkCard";
import { Button } from "../../../components/shared/ui/Button";
import { Typography } from "../../../components/shared/ui/Typography";
import { Skeleton } from "../../../components/shared/ui/Skeleton";

export default function TopDestinations() {
  const t = useTranslations("Home.TopDestinations");
  const { data: landmarks = [], isLoading, isError } = useTopLandmarks();
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth > 768 ? 800 : 320;
      scrollRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <section className="py-24 bg-background overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex justify-between gap-6 mb-12">
            <div>
              <Skeleton className="w-32 h-6 mb-4" />
              <Skeleton className="w-64 md:w-96 h-12" />
            </div>
            <Skeleton className="w-32 h-10 hidden md:block" />
          </div>
          <div className="flex gap-4 md:gap-6 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="w-[calc(50%-8px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] shrink-0 h-96 rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError || landmarks.length === 0) return null;

  return (
    <section className="py-24 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Header Row: Title on left, View All on right */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          
          {/* Left: Title & Subtitle */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Sparkles size={16} className="text-primary animate-pulse" />
              <Typography.HeaderMono className="text-primary font-bold text-sm">
                {t("title")}
              </Typography.HeaderMono>
            </div>
            
            <Typography.Headline level={2} className="font-black text-on-background max-w-2xl">
              {t("subtitle")}
            </Typography.Headline>
          </div>

          {/* Right: View All & Carousel Controls */}
          <div className="flex items-center gap-6">
            
            <Link 
              href="/explore" 
              className="group flex items-center gap-2 font-label text-sm tracking-[0.15em] uppercase font-bold text-on-background hover:text-primary transition-colors"
            >
              <span>{t("view_all")}</span>
              <ArrowRight size={18} className="transform rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </Link>

            {/* Subtle Divider */}
            <div className="hidden md:block w-px h-8 bg-outline-variant" />

            {/* Desktop Navigation Arrows */}
            <div className="hidden md:flex items-center gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                onClick={() => scroll('left')}
                aria-label="Scroll left"
              >
                <ChevronLeft size={20} className="rtl:rotate-180" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={() => scroll('right')}
                aria-label="Scroll right"
              >
                <ChevronRight size={20} className="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </div>

        {/* Carousel / Grid underneath */}
        <div className="relative -mx-4 px-4 md:mx-0 md:px-0">
          <div 
            ref={scrollRef}
            className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-8"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {landmarks.map((landmark) => (
              <div 
                key={landmark._id} 
                className="w-[calc(50%-8px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] shrink-0 snap-start"
              >
                <LandmarkCard landmark={landmark} />
              </div>
            ))}
          </div>
          
          {/* Subtle fade edges for mobile horizontal scroll hint */}
          <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-background to-transparent md:hidden pointer-events-none" />
          <div className="absolute top-0 left-0 w-8 h-full bg-gradient-to-r from-background to-transparent md:hidden pointer-events-none" />
        </div>

      </div>
    </section>
  );
}

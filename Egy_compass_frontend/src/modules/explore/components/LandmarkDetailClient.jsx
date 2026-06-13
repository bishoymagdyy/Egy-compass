"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link } from "@/src/i18n/navigation";
import { ArrowLeft, AlertCircle, Compass, Star, CheckCircle2, XCircle } from "lucide-react";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import LandmarkHero from "@/src/modules/explore/components/LandmarkHero";
import LandmarkInfo from "@/src/modules/explore/components/LandmarkInfo";
import LandmarkReviews from "@/src/modules/explore/components/LandmarkReviews";
import LandmarkGuides from "@/src/modules/explore/components/LandmarkGuides";
import SimilarLandmarks from "@/src/modules/explore/components/SimilarLandmarks";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { BottomSheet } from "@/src/components/shared/ui/BottomSheet";
import { Button } from "@/src/components/shared/ui/Button";
import { useLandmarkDetail } from "@/src/modules/explore/hooks/useLandmarks";

/**
 * Skeleton for the main content area below the hero
 */
function ContentSkeleton() {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-12">
      {/* Back link */}
      <Skeleton className="h-4 w-32 rounded-full mb-10" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">
        {/* Left col */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-2/3 rounded-xl" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-4/5 rounded-full" />
          </div>
          <div className="border-t border-outline-variant/10 pt-10 flex flex-col gap-6">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
        {/* Right col (info sidebar) */}
        <div className="flex flex-col gap-5">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function LandmarkDetailContent({ slug }) {
  const t = useTranslations("Explore.Detail");
  const tTags = useTranslations("Explore.Tags");
  const { data: landmark, isLoading, isError } = useLandmarkDetail(slug);
  const [selectedDate, setSelectedDate] = React.useState(null);
  const [selectedGuide, setSelectedGuide] = React.useState(null); // guide object | "self" | null

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      <HomeNavbar />

      {/* ── Hero ────────────────────────────────────────── */}
      <div className="pt-[88px]">
        <LandmarkHero landmark={landmark} isLoading={isLoading} />
      </div>

      {/* ── Error ── */}
      {isError && (
        <div className="flex-1 flex flex-col items-center justify-center gap-5 py-24">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center">
            <AlertCircle size={28} className="text-on-surface-variant/40" />
          </div>
          <Typography.Headline level={2} className=" text-2xl font-bold text-on-surface-variant">{t("not_found")}</Typography.Headline>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-mono text-xs uppercase tracking-widest transition-colors"
          >
            <ArrowLeft size={14} />
            {t("back")}
          </Link>
        </div>
      )}

      {/* ── Content Skeleton ── */}
      {isLoading && <ContentSkeleton />}

      {/* ── Main Content ── */}
      {!isLoading && landmark && (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-12">

          {/* Back navigation */}
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary font-mono text-xs uppercase tracking-widest transition-colors mb-8"
          >
            <ArrowLeft size={14} />
            {t("back")}
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">

            {/* ── Left: Description + Highlights + Included ──── */}
            <div className="lg:col-span-2 flex flex-col gap-12">

              {/* About */}
              {landmark?.description && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Compass size={16} className="text-primary" />
                    <Typography.HeaderMono className=" text-[11px] uppercase tracking-[0.3em] font-bold text-primary">
                      {t("about")}
                    </Typography.HeaderMono>
                  </div>
                  <Typography.Body className=" text-lg text-on-surface-variant leading-relaxed">
                    {landmark.description}
                  </Typography.Body>

                  {/* ── Tags ── */}
                  {landmark.tags && landmark.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-8">
                      {landmark.tags.filter(tag => tTags.has?.(tag.toLowerCase())).map((tag, idx) => (
                        <div 
                          key={idx} 
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/20 hover:border-primary/30 transition-colors cursor-default"
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-on-surface-variant">
                            {tTags(tag.toLowerCase())}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* Similar Landmarks under Description */}
              <div className="pt-8 border-t border-outline-variant/10">
                <SimilarLandmarks landmarkId={landmark._id} />
              </div>
            </div>

            {/* ── Right: Sticky Info Sidebar (Desktop) & Bottom Sheet (Mobile) ── */}
            <div className="relative lg:-mt-10 z-10">
              
              {/* Desktop Sidebar */}
              <div className="hidden lg:block lg:sticky lg:top-28 lg:self-start">
                <LandmarkInfo
                  landmark={landmark}
                  isLoading={false}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  selectedGuide={selectedGuide}
                  onSelectGuide={setSelectedGuide}
                />
              </div>

              {/* Mobile Bottom Sheet */}
              <div className="lg:hidden">
                <BottomSheet
                  title={t("book_tour", { defaultValue: "Book Tour" })}
                  trigger={
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">
                          {t("starting_from", { defaultValue: "From" })}
                        </span>
                        <div className="flex items-end gap-1 font-bold text-on-surface">
                          <span className="text-xl">{landmark.ticketPrice?.toLocaleString()}</span>
                          <span className="text-xs mb-0.5">{t("EGP", { defaultValue: "EGP" })}</span>
                        </div>
                      </div>
                      <Button className="px-8 font-bold shadow-md shadow-primary/20">
                        {t("select_dates", { defaultValue: "Select Dates" })}
                      </Button>
                    </div>
                  }
                >
                  <LandmarkInfo
                    landmark={landmark}
                    isLoading={false}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    selectedGuide={selectedGuide}
                    onSelectGuide={setSelectedGuide}
                  />
                </BottomSheet>
              </div>
            </div>
          </div>

          {/* ── Reviews (Full Width, Bottom) ── */}
          <div className="mt-20 pt-12 border-t border-outline-variant/10">
            <LandmarkReviews landmarkId={landmark._id} />
          </div>

        </main>
      )}

      <Footer />
    </div>
  );
}

export default function LandmarkDetailClient({ slug }) {
  return (
    <React.Suspense fallback={<ContentSkeleton />}>
      <LandmarkDetailContent slug={slug} />
    </React.Suspense>
  );
}

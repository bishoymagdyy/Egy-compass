"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link } from "@/src/i18n/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { useGuideBySlug } from "@/src/modules/guides/hooks/useGuide";

import GuideProfileHero from "@/src/modules/guides/components/profile/GuideProfileHero";
import GuideProfileBio from "@/src/modules/guides/components/profile/GuideProfileBio";
import GuideProfileStats from "@/src/modules/guides/components/profile/GuideProfileStats";

function GuideContentSkeleton() {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 pt-[100px]">
      <Skeleton className="h-4 w-32 rounded-full mb-10" />
      <div className="flex items-center gap-6 mb-8">
        <Skeleton className="w-24 h-24 sm:w-32 sm:h-32 rounded-full shrink-0" />
        <div className="flex flex-col gap-4 w-full max-w-sm">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-10 w-full rounded-2xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
        <div className="flex flex-col gap-5">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function GuideDetailContent({ slug }) {
  const t = useTranslations("Guides.Profile");
  const { data: guide, isLoading, isError } = useGuideBySlug(slug);

  if (isLoading) return <GuideContentSkeleton />;

  if (isError || !guide) {
    return (
      <div className="min-h-screen bg-background text-on-background flex flex-col">
        <HomeNavbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-5 py-32">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center">
            <AlertCircle size={28} className="text-on-surface-variant/40" />
          </div>
          <Typography.Headline level={2} className="text-2xl font-bold text-on-surface-variant">
            {t("not_found", { defaultValue: "Guide Not Found" })}
          </Typography.Headline>
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-mono text-xs uppercase tracking-widest transition-colors"
          >
            <ArrowLeft size={14} />
            {t("back_to_directory", { defaultValue: "Back to Directory" })}
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col selection:bg-primary/30">
      <HomeNavbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-8 pt-[100px]">
        
        {/* Back navigation */}
        <Link
          href="/guides"
          className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary font-mono text-xs uppercase tracking-widest transition-colors mb-6"
        >
          <ArrowLeft size={14} />
          {t("back_to_directory", { defaultValue: "Back to Directory" })}
        </Link>

        {/* ── Hero Profile ── */}
        <GuideProfileHero guide={guide} t={t} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          
          {/* ── Left Column: Bio & Details ── */}
          <GuideProfileBio guide={guide} t={t} />

          {/* ── Right Column: Sticky Stats & Booking ── */}
          <GuideProfileStats guide={guide} t={t} />

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function GuideProfileClient({ slug }) {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-background"><HomeNavbar /><GuideContentSkeleton /></div>}>
      <GuideDetailContent slug={slug} />
    </React.Suspense>
  );
}

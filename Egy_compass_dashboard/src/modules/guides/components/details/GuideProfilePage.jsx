"use client";

import React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/src/i18n/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/src/components/shared/ui/Button';
import { Typography } from '@/src/components/shared/ui/Typography';
import { GuideProfileHeader } from './GuideProfileHeader';
import { GuideInfo } from './GuideInfo';
import { GuideLandmarks } from './GuideLandmarks';
import { GuideBookings } from './GuideBookings';
import { GuideReviewsPanel } from './GuideReviewsPanel';
import { useGuideDetails } from '../../hooks/useGuides';

export function GuideProfilePage({ profileId }) {
  const t = useTranslations("Guides.profile");
  const router = useRouter();

  const { data: profile, isLoading, isError } = useGuideDetails(profileId);

  if (isLoading) {
    return <div className="flex justify-center items-center h-[60vh]"><div className="w-8 h-8 border-2 border-tertiary/20 border-t-tertiary rounded-full animate-spin" /></div>;
  }

  if (isError || !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Typography.Headline level={3} className="text-error mb-2">Profile Corrupted</Typography.Headline>
        <Typography.Body className="text-on-surface/50 mb-6 font-mono text-xs uppercase tracking-widest">
          The requested dossier could not be located in the archives.
        </Typography.Body>
        <Button variant="outline" onClick={() => router.push('/guides')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("return_list")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto flex flex-col pt-4 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-500 pb-12 overflow-x-hidden">
      <div className="mb-6">
        <button
          onClick={() => router.push('/guides')}
          className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-on-surface-variant hover:text-tertiary transition-colors mb-4 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          {t("return_list")}
        </button>

        <Typography.Headline level={2} className="text-on-surface mb-2">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant max-w-2xl">
          {t("subtitle")}
        </Typography.Body>
      </div>

      <GuideProfileHeader user={profile.userId} profile={profile} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6 w-full">
        <div className="xl:col-span-2 flex flex-col min-w-0">
          <Typography.Headline level={4} className="mb-4 text-on-surface">
            {t("metrics")}
          </Typography.Headline>
          <GuideInfo profile={profile} />

          <GuideBookings profileId={profileId} />
          
          <div className="mt-8">
            <GuideReviewsPanel profile={profile} />
          </div>
        </div>

        <div className="xl:col-span-1 min-w-0">
          <GuideLandmarks profile={profile} />
        </div>
      </div>
    </div>
  );
}

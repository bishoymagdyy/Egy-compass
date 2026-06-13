import React from 'react';
import { getTranslations } from 'next-intl/server';
import DiscoverClient from '@/src/modules/itinerary/components/discover/DiscoverClient';

// Server Component for Metadata & initial SEO
export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Itineraries.Discover' });

  return {
    title: `${t('title')} | Egypt Compass`,
    description: t('subtitle'),
  };
}

export default function DiscoverItinerariesPage() {
  return <DiscoverClient />;
}

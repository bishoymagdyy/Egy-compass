import React from 'react';
import { getTranslations } from 'next-intl/server';
import ItineraryDetailClient from '@/src/modules/itinerary/components/detail/ItineraryDetailClient';

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'Itineraries.Detail' });

  // Clean the slug by removing any query params or extra decoding issues
  const cleanSlug = slug ? slug.split('?')[0] : '';
  const titleSlug = cleanSlug.split('-').slice(0, -1).join(' ') || 'Itinerary';

  return {
    title: `${titleSlug} | Egypt Compass`,
    description: `View full details, stops, and pricing for this itinerary on Egypt Compass.`,
  };
}

export default async function ItineraryDetailPage({ params }) {
  const { slug } = await params;
  return <ItineraryDetailClient idOrSlug={slug} />;
}

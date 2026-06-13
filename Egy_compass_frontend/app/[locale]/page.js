import { getTranslations } from 'next-intl/server';
import HomeModule from "../../src/modules/home/HomeModule";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.home' });
  
  return {
    title: t('title', { fallback: 'EgyCompass - Discover the Wonders of Egypt' }),
    description: t('description', { fallback: 'Book verified tour guides and explore premium itineraries across Egypt with EgyCompass.' }),
  };
}

export default function Home() {
  return <HomeModule />;
}

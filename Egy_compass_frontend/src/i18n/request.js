import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

const namespaces = [
  "Common",
  "Auth",
  "Nav",
  "Header",
  "Dashboard",
  "Errors",
  "Landmarks",
  "Bookings",
  "Itineraries",
  "Notifications",
  "Guides",
  "Users",
  "Reviews",
  "GuideProfile",
  "UserAuth",
  "Home",
  "Explore",
  "Languages",
  "seo",
  "AiChat",
  "Locations",
  "TouristProfile",
  "Cities",
  "Tags"
];

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale)) {
    locale = routing.defaultLocale;
  }

  const messages = {};
  
  for (const ns of namespaces) {
    try {
      messages[ns] = (await import(`../../messages/${locale}/${ns}.json`)).default;
    } catch (error) {
      console.warn(`Could not load namespace ${ns} for locale ${locale}`);
      messages[ns] = {};
    }
  }

  return {
    locale,
    messages,
    timeZone: 'Africa/Cairo' // Default timezone for Egypt
  };
});

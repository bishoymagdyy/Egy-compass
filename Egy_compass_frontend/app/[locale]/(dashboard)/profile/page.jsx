import { setRequestLocale, getTranslations } from "next-intl/server";
import { TouristDashboardView } from "@/src/modules/tourist/components/profile/TouristDashboardView";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "TouristProfile" });
  return {
    title: t("title", { defaultValue: "My Profile | Egy-Compass" }),
  };
}

export default async function TouristProfilePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="container mx-auto px-4 md:px-8 py-8 md:py-12 max-w-7xl">
      <TouristDashboardView />
    </div>
  );
}

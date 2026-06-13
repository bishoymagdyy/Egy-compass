import { getTranslations } from "next-intl/server";
import ExploreScreen from "@/src/modules/explore/screens/ExploreScreen";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Explore.Browse" });

  return {
    title: t("title", { defaultValue: "Explore Egypt's Landmarks" }),
    description: t("subtitle", { defaultValue: "Discover historical sites, hidden gems, and iconic monuments across Egypt." }),
  };
}

export default function ExplorePage() {
  return <ExploreScreen />;
}

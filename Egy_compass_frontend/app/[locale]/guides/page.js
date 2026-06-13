import { getTranslations } from "next-intl/server";
import GuidesScreen from "@/src/modules/guides/screens/GuidesScreen";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Guides.Directory" });
  return {
    title: t("meta_title", { defaultValue: "Tour Guides — Egypt Compass" }),
    description: t("meta_desc", { defaultValue: "Browse our expert, verified tour guides and find the perfect guide for your Egyptian adventure." }),
  };
}

export default function GuidesPage() {
  return <GuidesScreen />;
}

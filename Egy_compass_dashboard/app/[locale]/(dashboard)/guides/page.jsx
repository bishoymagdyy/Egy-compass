import { getTranslations } from "next-intl/server";
import { GuidesPage } from "@/src/modules/guides/components/list/GuidesPage";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Guides" });
  
  return {
    title: `${t("title")} | Admin Dashboard`,
    description: t("subtitle"),
  };
}

export default function Page() {
  return <GuidesPage />;
}

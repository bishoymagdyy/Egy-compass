import { getTranslations } from "next-intl/server";
import { GuideProfilePage } from "@/src/modules/guides/components/details/GuideProfilePage";

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "Guides.profile" });
  
  return {
    title: `${t("title")} | Admin Dashboard`,
    description: t("subtitle"),
  };
}

export default async function Page({ params }) {
  const { id } = await params;
  return <GuideProfilePage profileId={id} />;
}

import { getTranslations } from "next-intl/server";
import CheckoutCallbackScreen from "@/src/modules/checkout/screens/CheckoutCallbackScreen";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Explore.Checkout.Callback" });

  return {
    title: t("meta_title", { defaultValue: "Payment Status | Egy-Compass" }),
  };
}

export default function CheckoutCallbackPage() {
  return <CheckoutCallbackScreen />;
}

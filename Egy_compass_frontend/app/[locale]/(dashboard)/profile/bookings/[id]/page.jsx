import React from "react";
import { getTranslations } from "next-intl/server";
import { BookingDetailClient } from "@/src/modules/tourist/components/profile/BookingDetailClient";

export async function generateMetadata({ params }) {
  const awaitedParams = await params;
  const t = await getTranslations({ locale: awaitedParams.locale, namespace: "TouristProfile" });
  return {
    title: t("booking_details_title", { defaultValue: "Booking Details | EG Compass" }),
  };
}

export default async function BookingDetailPage({ params }) {
  // Await the params object before accessing properties
  const awaitedParams = await params;
  
  return (
    <div className="flex-1 w-full flex flex-col">
      <BookingDetailClient id={awaitedParams.id} />
    </div>
  );
}

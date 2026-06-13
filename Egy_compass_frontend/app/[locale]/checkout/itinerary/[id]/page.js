import React from "react";
import CheckoutClient from "@/src/modules/checkout/components/CheckoutClient";

export const metadata = {
  title: "Itinerary Checkout | Egy-Compass",
};

export default async function ItineraryCheckoutPage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const { id } = resolvedParams;

  if (!id) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-on-surface-variant">
        Invalid checkout session. Missing itinerary reference.
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-surface">
      <CheckoutClient 
        searchParams={resolvedSearch}
        itineraryId={id}
      />
    </main>
  );
}

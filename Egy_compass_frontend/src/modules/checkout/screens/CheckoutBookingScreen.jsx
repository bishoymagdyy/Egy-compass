import React from "react";
import CheckoutClient from "@/src/modules/checkout/components/CheckoutClient";
import { exploreLandmarkService } from "@/src/modules/explore/services/landmark.service";

export default async function CheckoutBookingScreen({ searchParams }) {
  const { landmarkId, guideId } = searchParams;

  if (!landmarkId) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-on-surface-variant">
        Invalid checkout session. Missing landmark reference.
      </div>
    );
  }

  try {
    // Fetch landmark data (getBySlug handles both slugs and ObjectIds on backend)
    const landmark = await exploreLandmarkService.getBySlug(landmarkId);

    // Fetch guide data securely from the landmark's active guides
    let guide = null;
    if (guideId) {
      const guidesResponse = await exploreLandmarkService.getGuides(landmarkId);
      const guidesList = guidesResponse?.guides || guidesResponse?.results || [];
      guide = guidesList.find((g) => g._id === guideId) || null;
    }

    return (
      <main className="min-h-screen bg-surface">
        <CheckoutClient 
          landmark={landmark} 
          guide={guide} 
          searchParams={searchParams} 
        />
      </main>
    );
  } catch (error) {
    console.error("Failed to load checkout data:", error);
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <h2 className="text-xl font-bold text-on-surface">Oops! Something went wrong.</h2>
        <p className="text-on-surface-variant">We couldn't load the checkout details. Please try again.</p>
      </div>
    );
  }
}

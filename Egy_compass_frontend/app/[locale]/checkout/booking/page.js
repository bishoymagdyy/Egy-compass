import React from "react";
import CheckoutBookingScreen from "@/src/modules/checkout/screens/CheckoutBookingScreen";

export const metadata = {
  title: "Checkout | Egy-Compass",
};

export default async function BookingCheckoutPage({ searchParams }) {
  const resolvedParams = await searchParams;
  return <CheckoutBookingScreen searchParams={resolvedParams} />;
}

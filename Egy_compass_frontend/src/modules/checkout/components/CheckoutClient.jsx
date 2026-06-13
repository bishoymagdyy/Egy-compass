"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema } from "../validators/checkout.schema";
import { useCreateBooking, useInitiatePayment } from "../hooks/useCheckout";
import { useTranslations } from "next-intl";
import { useAuthStore } from "@/src/stores/authStore";
import { useItineraryDetail } from "@/src/modules/itinerary/hooks/useItineraries";
import OrderSummaryPanel from "./OrderSummaryPanel";
import ItineraryOrderSummaryPanel from "./ItineraryOrderSummaryPanel";
import { Input } from "@/src/components/shared/ui/Input";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { CreditCard, Wallet, AlertCircle } from "lucide-react";

export default function CheckoutClient({ landmark, guide, searchParams, itineraryId }) {
  const t = useTranslations("Explore.Checkout");
  const user = useAuthStore((state) => state.user);

  // Extract initial query params
  const initialGroupSize = parseInt(searchParams.groupSize || "1", 10);
  const date = searchParams.date;
  const time = searchParams.time;
  
  const { mutateAsync: createBooking, isPending: isBooking } = useCreateBooking();
  const { mutateAsync: initiatePayment, isPending: isPaying } = useInitiatePayment();
  const { data: itinerary, isLoading: isLoadingItinerary } = useItineraryDetail(itineraryId);

  const isSubmitting = isBooking || isPaying;

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      groupSize: initialGroupSize,
      specialRequests: "",
      paymentMethod: "card",
      billingData: {
        first_name: user?.firstName || "",
        last_name: user?.lastName || "",
        email: user?.email || "",
        phone_number: "", // Will force user to enter this
      }
    }
  });

  const currentGroupSize = watch("groupSize");
  const currentPaymentMethod = watch("paymentMethod");

  const onSubmit = async (data) => {
    try {
      let bookingId;
      let referenceType;

      if (itineraryId && itinerary) {
        // Itinerary Checkout Flow
        bookingId = itinerary._id;
        referenceType = "Itinerary";
      } else {
        // Standard Tour Booking Flow
        const bookingPayload = {
          landmarkId: landmark._id,
          date,
          time,
          groupSize: data.groupSize,
          guideId: guide ? guide._id : undefined,
          requestGuide: !!guide,
          specialRequests: data.specialRequests
        };

        const bookingResult = await createBooking(bookingPayload);
        bookingId = bookingResult?.booking?._id || bookingResult?._id || bookingResult?.id;
        referenceType = "TourBooking";
      }

      if (!bookingId) {
         throw new Error("Failed to retrieve booking ID from server.");
      }

      // 2. Initiate Payment Session
      const paymentPayload = {
        referenceId: bookingId,
        referenceType: referenceType,
        paymentMethod: data.paymentMethod,
        billingData: data.billingData
      };

      const paymentResult = await initiatePayment(paymentPayload);
      
      // 3. Redirect to Paymob iframe or wallet redirect URL
      const targetUrl = paymentResult?.iframeUrl || paymentResult?.redirectUrl;
      if (targetUrl) {
        window.location.href = targetUrl;
      } else {
        throw new Error("Payment gateway did not return a valid URL. Result: " + JSON.stringify(paymentResult));
      }

    } catch (error) {
      console.error("Checkout flow failed:", error);
      // Toast is handled by mutations
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 lg:py-12 max-w-6xl">
      
      <div className="mb-8">
        <Typography.Headline level={2} className="font-serif italic text-3xl md:text-4xl text-on-surface">
          {t("secure_checkout", { defaultValue: "Secure Checkout" })}
        </Typography.Headline>
        <Typography.Body className="text-on-surface-variant mt-2">
          {t("checkout_subtitle", { defaultValue: "Complete your billing details to finalize your booking." })}
        </Typography.Body>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Form */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
            
            {/* Booking Details Section (Hidden for Itineraries since it's pre-configured) */}
            {!itineraryId && (
              <section className="bg-surface border border-outline-variant/20 rounded-2xl p-6 md:p-8">
               <Typography.Headline level={4} className="font-bold text-on-surface mb-6">
                 {t("booking_details", { defaultValue: "Booking Details" })}
               </Typography.Headline>
               
               <div className="grid grid-cols-1 gap-6">
                 <div>
                   <label className="block text-xs font-mono uppercase tracking-widest text-on-surface-variant mb-2">
                     {t("group_size_label", { defaultValue: "Number of People" })}
                   </label>
                   <div className="flex items-center gap-4">
                     <button 
                       type="button"
                       onClick={() => setValue("groupSize", Math.max(1, currentGroupSize - 1))}
                       className="w-10 h-10 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors border border-outline-variant/10"
                     >
                       -
                     </button>
                     <span className="font-mono text-lg font-bold w-8 text-center">{currentGroupSize}</span>
                     <button 
                       type="button"
                       onClick={() => setValue("groupSize", Math.min(100, currentGroupSize + 1))}
                       className="w-10 h-10 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors border border-outline-variant/10"
                     >
                       +
                     </button>
                   </div>
                   {errors.groupSize && <span className="text-error text-xs mt-1 block">{errors.groupSize.message}</span>}
                 </div>

                 <div>
                    <Input
                      label={t("special_requests", { defaultValue: "Special Requests (Optional)" })}
                      placeholder={t("special_requests_placeholder", { defaultValue: "E.g., Accessibility needs, dietary restrictions..." })}
                      error={errors.specialRequests?.message}
                      {...register("specialRequests")}
                    />
                 </div>
               </div>
              </section>
            )}

            {/* Billing Details Section */}
            <section className="bg-surface border border-outline-variant/20 rounded-2xl p-6 md:p-8">
               <Typography.Headline level={4} className="font-bold text-on-surface mb-6">
                 {t("billing_details", { defaultValue: "Billing Details" })}
               </Typography.Headline>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label={t("first_name", { defaultValue: "First Name" })}
                    error={errors.billingData?.first_name?.message}
                    {...register("billingData.first_name")}
                  />
                  <Input
                    label={t("last_name", { defaultValue: "Last Name" })}
                    error={errors.billingData?.last_name?.message}
                    {...register("billingData.last_name")}
                  />
                  <Input
                    label={t("email", { defaultValue: "Email Address" })}
                    type="email"
                    error={errors.billingData?.email?.message}
                    {...register("billingData.email")}
                  />
                  <Input
                    label={t("phone", { defaultValue: "Phone Number" })}
                    type="tel"
                    placeholder="e.g., 01012345678"
                    error={errors.billingData?.phone_number?.message}
                    {...register("billingData.phone_number")}
                  />
               </div>
            </section>

            {/* Payment Method Section */}
            <section className="bg-surface border border-outline-variant/20 rounded-2xl p-6 md:p-8">
               <Typography.Headline level={4} className="font-bold text-on-surface mb-6">
                 {t("payment_method", { defaultValue: "Payment Method" })}
               </Typography.Headline>
               
               <div className="grid grid-cols-1 gap-4">
                  <label className={`cursor-pointer flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${currentPaymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-outline-variant/20 hover:border-outline-variant/50'}`}>
                    <input type="radio" value="card" {...register("paymentMethod")} className="sr-only" />
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${currentPaymentMethod === 'card' ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                      <CreditCard size={20} />
                    </div>
                    <div>
                      <Typography.Body className="font-bold text-on-surface">{t("credit_card", { defaultValue: "Credit / Debit Card" })}</Typography.Body>
                      <Typography.Body className="text-xs text-on-surface-variant">Visa, Mastercard, Meeza</Typography.Body>
                    </div>
                  </label>
               </div>
               {errors.paymentMethod && <span className="text-error text-xs mt-2 block">{errors.paymentMethod.message}</span>}
               
               <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant/20">
                 <AlertCircle size={16} className="text-on-surface-variant shrink-0 mt-0.5" />
                 <Typography.Body className="text-xs text-on-surface-variant">
                   {t("payment_notice", { defaultValue: "You will be redirected securely to Paymob to complete your payment. Do not close the window until you are redirected back to the dashboard." })}
                 </Typography.Body>
               </div>
            </section>

          </form>
        </div>

        {/* Right Column: Order Summary & Submit */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
          {itineraryId ? (
            <ItineraryOrderSummaryPanel itinerary={itinerary} />
          ) : (
            <OrderSummaryPanel 
              landmark={landmark} 
              guide={guide} 
              date={date} 
              time={time} 
              groupSize={currentGroupSize} 
            />
          )}

          <Button 
            type="submit" 
            form="checkout-form"
            isLoading={isSubmitting}
            className="w-full h-14 rounded-2xl text-base font-black tracking-wide shadow-xl shadow-primary/20"
          >
            {isSubmitting 
              ? t("processing", { defaultValue: "Processing..." }) 
              : t("confirm_and_pay", { defaultValue: "Confirm & Pay Securely" })}
          </Button>
        </div>

      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState, Suspense } from "react";
import { Link } from "@/src/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";

function CheckoutCallbackContent() {
  const searchParams = useSearchParams();
  const t = useTranslations("Explore.Checkout.Callback");
  const [isSyncing, setIsSyncing] = useState(true);
  
  const isSuccess = searchParams.get("success") === "true";
  const orderId = searchParams.get("order");
  const hmac = searchParams.get("hmac");

  // SECURE LOCAL SYNC: Sync webhook data with backend on mount.
  useEffect(() => {

    if (!hmac) {
      setIsSyncing(false);
      return;
    }

    const syncWebhookLocally = async () => {
      try {
        const flatParams = {};
        searchParams.forEach((value, key) => {
          flatParams[key] = value;
        });

        const normalizedPayload = {
          ...flatParams,
          success: isSuccess,
          amount_cents: parseInt(flatParams.amount_cents || "0", 10),
          order: { id: orderId },
          source_data: {
            pan: flatParams["source_data.pan"],
            type: flatParams["source_data.type"],
            sub_type: flatParams["source_data.sub_type"]
          }
        };

        await fetch(`/api/v1/payments/webhook?hmac=${hmac}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(normalizedPayload)
        });
      } catch (e) {
        console.error("Local sync failed", e);
      } finally {
        setIsSyncing(false);
      }
    };

    syncWebhookLocally();
  }, [hmac, isSuccess, orderId, searchParams]);

  if (isSyncing) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-surface gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-on-surface-variant font-medium">{t("verifying", { defaultValue: "Verifying transaction securely..." })}</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-surface px-4 py-12">
      <div className="max-w-md w-full bg-surface-container rounded-3xl p-8 border border-outline-variant/20 shadow-2xl text-center">
        
        <div className="flex justify-center mb-6">
          {isSuccess ? (
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center text-green-500">
              <CheckCircle size={40} />
            </div>
          ) : (
            <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center text-error">
              <XCircle size={40} />
            </div>
          )}
        </div>

        <h1 className="text-2xl font-black font-serif italic text-on-surface mb-2">
          {isSuccess ? t("success_title", { defaultValue: "Payment Successful!" }) : t("failed_title", { defaultValue: "Payment Failed" })}
        </h1>
        
        <p className="text-on-surface-variant mb-8">
          {isSuccess 
            ? t("success_desc", { defaultValue: "Your booking has been successfully paid for and confirmed. The digital tickets are available in your dashboard." }) 
            : t("failed_desc", { defaultValue: "We were unable to process your transaction. Please try again or use a different payment method." })}
        </p>

        {orderId && (
          <div className="text-xs font-mono text-on-surface-variant/50 bg-surface-container-highest py-2 px-4 rounded-lg mb-8">
            {t("reference", { defaultValue: "Reference" })}: {orderId}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Link href="/profile">
            <Button className="w-full h-12 rounded-xl text-sm font-bold shadow-lg">
              {isSuccess ? t("view_bookings", { defaultValue: "View My Bookings" }) : t("manage_booking", { defaultValue: "Manage Pending Booking" })}
            </Button>
          </Link>
          
          {!isSuccess && (
            <Link href="/explore">
              <Button variant="outline" className="w-full h-12 rounded-xl text-sm font-bold">
                {t("return_explore", { defaultValue: "Return to Explore" })}
              </Button>
            </Link>
          )}
        </div>

      </div>
    </div>
  );
}

export default function CheckoutCallbackScreen() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex flex-col items-center justify-center bg-surface gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-on-surface-variant font-medium">Loading...</p>
      </div>
    }>
      <CheckoutCallbackContent />
    </Suspense>
  );
}

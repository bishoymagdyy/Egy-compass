import React from "react";
import { Button } from "@/src/components/shared/ui/Button";
import { AlertCircle } from "lucide-react";

export function CancelPanel({ isCancellable, cancelMutation, setIsCancelModalOpen, t }) {
  if (!isCancellable) return null;

  return (
    <div className="bg-error/5 border border-error/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 justify-between">
      <div className="flex gap-4 items-start">
        <AlertCircle className="text-error shrink-0 mt-1" size={24} />
        <div>
          <h4 className="font-bold text-error mb-1">Cancellation Policy</h4>
          <p className="text-sm text-on-surface/70 leading-relaxed max-w-lg">
            {t("cancel_description", { defaultValue: "Plans changed? You can cancel your booking for a full refund up to 24 hours before your tour starts." })}
          </p>
        </div>
      </div>
      <Button 
        variant="outline" 
        className="shrink-0 border-error/50 text-error hover:bg-error/10"
        onClick={() => setIsCancelModalOpen(true)}
        disabled={cancelMutation.isPending}
      >
        {cancelMutation.isPending ? "..." : t("cancel_booking", { defaultValue: "Cancel Booking" })}
      </Button>
    </div>
  );
}

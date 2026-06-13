import React from "react";
import { Hash, CreditCard, CheckCircle2, AlertTriangle, Ticket } from "lucide-react";
import { Badge } from "@/src/components/shared/ui/Badge";

export function BookingSummaryCard({ booking, t }) {
  const ticketPrice = booking.priceSnapshot?.ticketPrice || 0;
  const guideRate = booking.priceSnapshot?.guideRate || 0;
  const totalPrice = booking.totalPrice || 0;

  return (
    <div className="bg-surface border border-outline-variant/30 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-6">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-on-surface">{t("payment_summary", { defaultValue: "Payment Summary" })}</h3>
        <Badge 
          variant={
            booking.status === "Confirmed" ? "success" : 
            booking.status === "Pending" ? "warning" : 
            booking.status === "Cancelled" ? "destructive" : "default"
          }
          className="uppercase tracking-widest text-[10px] font-bold px-3 shadow-sm"
        >
          {t(`status_${booking.status?.toLowerCase()}`, { defaultValue: booking.status })}
        </Badge>
      </div>

      <div className="h-px bg-outline-variant/20 w-full" />

      {/* Booking Reference */}
      <div>
        <p className="text-xs font-semibold text-on-surface/50 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Hash size={14} /> {t("booking_reference", { defaultValue: "Reference Code" })}
        </p>
        <div className="bg-surface-container-low px-4 py-3 rounded-xl border border-outline-variant/30 font-mono text-sm font-bold text-primary text-center tracking-widest break-all">
          {(booking._id || booking.id || "UNKNOWN").toUpperCase()}
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="flex flex-col gap-3">
        <div className="flex justify-between text-on-surface/80 text-sm">
          <span>{t("tickets", { defaultValue: "Tickets" })} (x{booking.groupSize})</span>
          <span className="font-mono font-medium">{ticketPrice * booking.groupSize} EGP</span>
        </div>
        {guideRate > 0 && (
          <div className="flex justify-between text-on-surface/80 text-sm">
            <span>{t("guide_fee", { defaultValue: "Guide Fee" })}</span>
            <span className="font-mono font-medium">{guideRate} EGP</span>
          </div>
        )}
      </div>

      <div className="h-px bg-outline-variant/20 w-full" />

      {/* Total */}
      <div className="flex justify-between items-center">
        <span className="font-bold text-lg text-on-surface">{t("total", { defaultValue: "Total (EGP)" })}</span>
        <span className="font-mono font-bold text-2xl text-primary">{totalPrice}</span>
      </div>

      {/* Payment Status Pill */}
      <div className={`mt-2 py-3 rounded-xl text-center text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 ${
        booking.paymentStatus === "Paid" 
          ? "bg-success/10 text-success border border-success/20" 
          : "bg-warning/10 text-warning-dark border border-warning/20"
      }`}>
        {booking.paymentStatus === "Paid" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
        {t(`payment_${booking.paymentStatus?.toLowerCase()}`, { defaultValue: booking.paymentStatus })}
      </div>
    </div>
  );
}

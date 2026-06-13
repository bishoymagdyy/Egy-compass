import React from "react";
import { useTranslations } from "next-intl";
import {
  Shield,
  Trash2,
  Settings,
  Star,
  User,
  History,
  TrendingDown,
  ChevronRight,
  Calculator
} from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Badge } from "@/src/components/shared/ui/Badge";
import { cn } from "@/src/utils/cn";

export function ItineraryMetaSidebar({
  itinerary,
  onToggleFeatured,
  onDelete,
  isToggling = false,
  isDeleting = false
}) {
  const t = useTranslations("Itineraries");

  const subtotal = itinerary.totalSubtotal;
  const total = itinerary.totalEstimatedPrice;
  const discount = itinerary.totalDiscount;
  const discountPercent = subtotal > 0 ? Math.round((discount / subtotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Pricing Engine Card */}
      <div className="bg-gradient-to-br from-surface-container-high to-surface-container rounded-2xl p-6 border border-outline-variant/10 shadow-2xl overflow-hidden relative group">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

        <h3 className="font-label text-[10px] uppercase tracking-[0.3em] text-primary mb-6 flex items-center gap-2">
          <Calculator className="w-3.5 h-3.5" />
          {t("details.pricing.title")}
        </h3>

        <div className="space-y-4">
          {/* Price Before */}
          <div className="flex justify-between items-center opacity-60">
            <span className="text-xs uppercase tracking-widest">{t("details.pricing.before")}</span>
            <span className="font-mono text-sm line-through">EGP {subtotal?.toLocaleString()}</span>
          </div>

          {/* Discount Percent */}
          {discountPercent > 0 && (
            <div className="flex justify-between items-center text-success">
              <span className="text-xs uppercase tracking-widest">{t("details.pricing.discount")}</span>
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                <TrendingDown className="w-3.5 h-3.5" />
                {t("details.pricing.percent", { percent: discountPercent })}
              </div>
            </div>
          )}

          <div className="h-px bg-outline-variant/10 my-2" />

          {/* Final Price */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.2em] opacity-40">{t("details.pricing.after")}</span>
            <div className="text-3xl font-serif font-bold text-primary group-hover:scale-105 transition-transform origin-left">
              EGP {total?.toLocaleString()}
            </div>
          </div>
        </div>

      </div>

      {/* Administrative Meta */}
      <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 space-y-6">
        <h3 className="font-label text-[10px] uppercase tracking-[0.3em] text-on-surface/40 flex items-center gap-2">
          <Shield className="w-3.5 h-3.5" />
          {t("details.meta")}
        </h3>

        <div className="space-y-4">
          {/* Registry Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center border border-white/5">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-widest opacity-40">{t("details.creator")}</span>
                  <span className="text-xs font-mono">{itinerary.createdBy?.name || "The Architect"}</span>
                </div>
              </div>
              <Badge className="bg-primary/10 text-primary border-0 text-[10px] font-mono">
                {itinerary.createdByRole}
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center border border-white/5">
                <History className="w-4 h-4 text-primary" />
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-widest opacity-40">{t("details.createdAt")}</span>
                <span className="text-xs font-mono">
                  {new Date(itinerary.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          <div className="h-px bg-outline-variant/10" />

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <Button
              variant="surface"
              className={cn(
                "w-full justify-between group h-11 border-outline-variant/10",
                itinerary.isFeatured && "ring-1 ring-primary/20"
              )}
              onClick={onToggleFeatured}
              isLoading={isToggling}
            >
              <div className="flex items-center gap-3">
                <Star className={cn("w-4 h-4", itinerary.isFeatured ? "fill-primary text-primary" : "text-on-surface/40")} />
                <span className="text-xs uppercase tracking-widest italic">{t("details.actions.toggle_featured")}</span>
              </div>
              {itinerary.isFeatured && <Badge className="bg-primary/20 text-primary text-[8px] tracking-tighter">YES</Badge>}
            </Button>

            {/* Edit Button - Only for Draft itineraries */}
            {itinerary.status === "Draft" && (
              <Link href={`/itineraries/${itinerary.slug || itinerary._id}/edit`} className="block">
                <Button variant="surface" className="w-full justify-between group h-11 border-outline-variant/10">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-on-surface/40 group-hover:rotate-45 transition-transform" />
                    <span className="text-xs uppercase tracking-widest italic">{t("details.actions.edit")}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </Button>
              </Link>
            )}

            {/* Delete Button - Only for Draft itineraries */}
            {itinerary.status === "Draft" && (
              <Button
                variant="surface"
                className="w-full justify-between group h-11 border-outline-variant/10 hover:bg-error/10 hover:text-error transition-colors"
                onClick={onDelete}
                isLoading={isDeleting}
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                  <span className="text-xs uppercase tracking-widest italic">{t("details.actions.delete")}</span>
                </div>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

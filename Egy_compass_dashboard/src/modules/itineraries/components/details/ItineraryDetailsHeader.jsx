import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Clock, BarChart, Calendar, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Badge } from "@/src/components/shared/ui/Badge";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";
import { useDeleteItinerary } from "../../hooks/useItineraries";
import { cn } from "@/src/utils/cn";

export function ItineraryDetailsHeader({ itinerary }) {
  const t = useTranslations("Itineraries");
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutate: deleteItinerary, isPending: isDeleting } = useDeleteItinerary({
    onSuccess: () => {
      router.push("/itineraries");
    }
  });

  const handleDeleteConfirm = () => {
    deleteItinerary(itinerary._id);
  };

  return (
    <div className="relative -mt-4 md:-mt-8 -mx-4 md:-mx-8 h-[350px] md:h-[450px] overflow-hidden group">
      {/* Hero Image */}
      <img
        src={itinerary.coverImageUrl || "/placeholder-itinerary.jpg"}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 brightness-[0.7]"
        alt={itinerary.title}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end px-8 pb-12">
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-primary text-[10px] tracking-tighter uppercase">
                REF: ITIN-{itinerary._id.slice(-6).toUpperCase()}
              </span>
              <div className="h-px w-12 bg-primary/40 border-primary/40 pt-px" />
            </div>

            <Typography.Headline level={1} className="text-4xl md:text-6xl font-serif font-bold text-on-surface leading-tight tracking-tight italic">
              {itinerary.title}
            </Typography.Headline>

            <div className="flex flex-wrap items-center gap-4">
              
              <div className="flex items-center gap-2 text-on-surface/60 font-mono text-[10px] uppercase tracking-widest">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                {itinerary.totalDays} {t("meta.days", { defaultValue: "Days" })}
              </div>

              <div className="flex items-center gap-2 text-on-surface/60 font-mono text-[10px] uppercase tracking-widest">
                <BarChart className="w-3.5 h-3.5 text-primary" />
                {itinerary.items?.length} {t("meta.stops", { defaultValue: "Stops" })}
              </div>
            </div>
          </div>

          {/* Quick Stats / Temporal Slot equivalent */}
          <div className="hidden md:flex bg-surface-container-low/40 backdrop-blur-xl p-6 rounded-2xl border border-outline-variant/15 flex-col items-center min-w-[200px] shadow-2xl">
            <span className="font-label text-[10px] uppercase tracking-[0.3em] text-primary mb-2">
              Status Flag
            </span>
            <div className={cn(
              "text-3xl font-serif font-bold tracking-tighter italic",
              itinerary.status === "Confirmed" ? "text-success" : "text-on-surface/80"
            )}>
              {itinerary.status}
            </div>
          </div>
        </div>
      </div>

      {/* Back Button */}
      <Link href="/itineraries" className="absolute top-8 left-8">
        <Button variant="surface" size="icon" className="bg-background/40 backdrop-blur-md border-outline-variant/10 shadow-xl rounded-xl hover:bg-background/60 text-white">
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </Link>

      {/* Delete Button */}
      <Button 
        variant="surface" 
        size="icon" 
        onClick={() => setIsDeleteDialogOpen(true)}
        className="absolute top-8 right-8 rtl:right-auto rtl:left-8 bg-error/80 backdrop-blur-md border-error/50 shadow-xl rounded-xl hover:bg-error text-white transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </Button>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title={t("actions.delete_title", { defaultValue: "Delete Itinerary" })}
        message={t("actions.delete_desc", { defaultValue: "Are you sure you want to delete this itinerary? This action cannot be undone." })}
        confirmText={t("actions.delete_confirm", { defaultValue: "Delete Itinerary" })}
        cancelText={t("actions.cancel", { defaultValue: "Cancel" })}
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

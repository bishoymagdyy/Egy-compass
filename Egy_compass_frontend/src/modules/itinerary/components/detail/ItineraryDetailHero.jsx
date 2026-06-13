import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Copy, Edit3, Globe, Lock, Trash2, ArrowLeft, ArrowRight } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Badge } from "@/src/components/shared/ui/Badge";
import ItineraryStatusBadge from "../shared/ItineraryStatusBadge";
import { useRouter } from "@/src/i18n/navigation";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";

export default function ItineraryDetailHero({
  itinerary,
  isOwner,
  onClone,
  onTogglePublic,
  onDelete,
  onEdit,
  isCloning,
  isToggling,
  isDeleting,
}) {
  const t = useTranslations("Itineraries.Detail");
  const tTags = useTranslations("Explore.Tags");
  const locale = useLocale();
  const router = useRouter();

  // Handle fallback image
  const fallbackImage = itinerary.items?.[0]?.landmarkId?.heroImageUrl || "/placeholder-egypt.jpg";
  const imageSrc = itinerary.coverImageUrl || fallbackImage;

  const displayTitle = itinerary.title || "Untitled Itinerary";
  const displayDescription = itinerary.description || "";

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-surface-container-highest">
      {/* Background Image */}
      <img
        src={imageSrc}
        alt={displayTitle}
        className="w-full h-full object-cover"
      />

      {/* Gradients for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />

      {/* Top Bar: Public Badge & Back Button */}
      <div className="absolute top-[100px] left-0 right-0 px-6 md:px-12 flex items-center justify-between z-50 pointer-events-none">

        {/* Left Side (Start): Public Badge */}
        <div className="pointer-events-auto">
          {itinerary.isPublic && (
            <Badge className="px-4 py-1.5 text-sm font-black tracking-widest bg-primary text-on-primary shadow-lg border-none">
              <Globe size={14} className={locale === 'ar' ? 'ml-1.5' : 'mr-1.5'} />
              {t("public", { defaultValue: "Public" })}
            </Badge>
          )}
        </div>

        {/* Right Side (End): Back Button */}
        <div className="pointer-events-auto">
          <Button
            variant="default"
            size="sm"
            onClick={() => router.back()}
            className="rounded-full px-4 shadow-lg font-bold"
          >
            {locale === 'ar' ? (
              <ArrowRight size={16} className="ml-2" />
            ) : (
              <ArrowLeft size={16} className="mr-2" />
            )}
            {t("back", { defaultValue: "Back" })}
          </Button>
        </div>
      </div>

      {/* Bottom Content: Title & Description */}
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 z-10">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          {/* Status badges removed */}
        </div>

        <Typography.Headline level={1} className="text-4xl md:text-5xl font-black text-white leading-tight max-w-4xl drop-shadow-lg">
          {displayTitle}
        </Typography.Headline>

        {displayDescription && (
          <Typography.Body className="text-white/80 mt-4 max-w-2xl text-base md:text-lg drop-shadow-md">
            {displayDescription}
          </Typography.Body>
        )}

        {/* Tags */}
        {itinerary.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6">
            {itinerary.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 bg-white/10 text-white border border-white/20 rounded-full text-xs font-mono uppercase tracking-widest backdrop-blur-sm">
                {tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons (Clone) */}
        {!isOwner && (
          <div className="mt-8">
            <Button
              variant="default"
              onClick={onClone}
              isLoading={isCloning}
              className="shadow-xl"
            >
              <Copy size={18} className="mr-3" />
              {t("clone", { defaultValue: "Clone This Trip" })}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

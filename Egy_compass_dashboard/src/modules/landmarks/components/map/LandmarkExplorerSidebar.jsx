import React from "react";
import { MapPin } from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Badge } from "@/src/components/shared/ui/Badge";
import { cn } from "@/src/utils/cn";
import { useTranslations } from "next-intl";

/**
 * Landmark Explorer Sidebar Component
 * "The Cartographer's Ledger"
 */
export function LandmarkExplorerSidebar({
  landmarks,
  selectedId,
  onSelect,
  isError,
  error
}) {
  const t = useTranslations("Landmarks");
  const router = useRouter();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Metrics Header */}
      <div className="p-4 border-b border-outline-variant/10">
        <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.2em] opacity-60 font-bold mb-2">
          {t("map.archive_metrics")}
        </Typography.HeaderMono>
        <div className="flex items-center justify-between text-xs">
          <span className="opacity-60">{t("map.plotted")}</span>
          <span className="font-semibold text-primary">{landmarks.length}</span>
        </div>
      </div>

      {/* List Content */}
      <div className="p-3 overflow-y-auto grow space-y-2">
        {isError && (
          <div className="p-3 rounded-lg bg-error-container/40 border border-error/20">
            <Typography.Body className="text-xs text-error">
              {t("map.error_load")} {error?.response?.data?.message || "Unknown API error"}
            </Typography.Body>
          </div>
        )}

        {!isError && landmarks.length === 0 && (
          <Typography.Body className="text-xs opacity-60 p-2 italic text-center">
            {t("map.no_valid_coords")}
          </Typography.Body>
        )}

        {!isError && landmarks.map((landmark) => {
          const isSelected = selectedId === landmark._id;
          return (
            <div
              key={landmark._id}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(landmark._id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(landmark._id);
                }
              }}
              className={cn(
                "w-full text-left p-3 rounded-xl border transition-all relative group",
                isSelected
                  ? "border-primary/40 bg-primary/10"
                  : "border-outline-variant/10 bg-surface-container hover:border-primary/20 hover:bg-surface-container-high"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <Typography.Body className="text-sm font-semibold leading-tight truncate">
                    {landmark.name}
                  </Typography.Body>
                  <Typography.Body className="text-[11px] opacity-60 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-primary/60" />
                    {landmark.location?.city || t("map.unknown_city")}
                  </Typography.Body>
                </div>
                <Badge className={cn("text-[9px] px-1.5 h-4", landmark.isActive ? "bg-primary/10 text-primary border-primary/20" : "opacity-40")}>
                  {landmark.isActive ? t("status_active") : t("status_inactive")}
                </Badge>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <Typography.Body className="text-[11px] opacity-70 font-mono">
                  {landmark.ticketPrice} EGP
                </Typography.Body>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[10px] font-mono uppercase tracking-wider opacity-60 group-hover:opacity-100 hover:text-primary"
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(`/landmarks/${landmark.slug || landmark._id}/edit`);
                  }}
                >
                  {t("guides.remove") === "Remove" ? t("actions.edit") : t("actions.edit")}
                  {/* Wait, I should use a more generic 'Manage' or 'Edit' key */}
                  {t("map.manage_btn").split(" ")[0]}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

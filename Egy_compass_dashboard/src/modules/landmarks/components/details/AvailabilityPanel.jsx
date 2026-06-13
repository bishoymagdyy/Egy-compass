import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";
import { useLandmarkAvailability } from "@/src/modules/landmarks/hooks/useLandmarks";
import { PanelNotice, PanelError } from "./Common";

/**
 * Availability Index Panel
 * Visualizes slots and occupancy for the next 14 days.
 */
export function AvailabilityPanel({ landmarkId }) {
    const t = useTranslations("Landmarks");
    const { from, to } = useMemo(() => {
      const now = new Date();
      const end = new Date();
      end.setDate(now.getDate() + 14);
      return {
        from: now.toISOString().split("T")[0],
        to: end.toISOString().split("T")[0],
      };
    }, []);

    const { data, isLoading, isError, refetch } = useLandmarkAvailability(landmarkId, from, to);
    const availabilityRows = data ? Object.entries(data).slice(0, 14) : [];

    return (
        <Card className="p-8 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-6">
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold">
              {t("availability.title")}
            </Typography.HeaderMono>
            
            {isLoading && <PanelNotice>{t("availability.loading")}</PanelNotice>}
            {isError && <PanelError onRetry={refetch}>{t("availability.error_load")}</PanelError>}
            
            {!isLoading && !isError && availabilityRows.length === 0 && (
              <PanelNotice>{t("availability.no_data")}</PanelNotice>
            )}

            {!isLoading && !isError && availabilityRows.length > 0 && (
              <div className="space-y-2">
                {availabilityRows.map(([date, item]) => (
                  <div key={date} className="flex items-center justify-between p-3 rounded-xl bg-surface-container border border-outline-variant/10 hover:border-primary/20 transition-colors">
                    <Typography.Body className="text-xs font-mono uppercase tracking-widest opacity-70">
                      {date}
                    </Typography.Body>
                    <div className="flex items-center gap-4">
                      <Badge className={item.closed ? "bg-error/10 text-error border-error/20" : "bg-primary/10 text-primary border-primary/20"}>
                        {item.closed ? t("availability.closed") : `${item.remaining} ${t("availability.left")}`}
                      </Badge>
                      <Typography.Body className="text-[11px] opacity-60 font-mono">
                        {item.booked}/{item.capacity} {t("availability.booked")}
                      </Typography.Body>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </Card>
    );
}

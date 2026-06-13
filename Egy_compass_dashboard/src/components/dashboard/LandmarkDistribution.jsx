"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card, CardHeader, CardContent, CardFooter } from "@/src/components/shared/ui/Card";
import { useRouter } from "@/src/i18n/navigation";

/**
 * Landmark Distribution Component
 * Visualizes visitor distribution across top landmarks using custom bars.
 */
export function LandmarkDistribution({ landmarks }) {
  const t = useTranslations("Dashboard");
  const router = useRouter();

  if (!landmarks || landmarks.length === 0) return null;

  // Find max booking count to calculate relative percentages
  const maxBookings = Math.max(...landmarks.map(l => l.bookingCount));

  return (
    <Card>
      <CardHeader
        title={t("top_landmarks")}
        description={t("visitor_distribution")}
      />

      <CardContent className="space-y-7">
        {landmarks.map((landmark, index) => {
          const percentage = (landmark.bookingCount / maxBookings) * 100;

          return (
            <div key={index} className="space-y-2.5 group cursor-pointer" onClick={() => router.push(`/landmarks/${landmark.slug || landmark._id}`)}>
              <div className="flex justify-between items-end">
                <Typography.Body className="text-xs font-semibold text-on-surface group-hover:text-primary transition-colors">
                  {landmark.name}
                </Typography.Body>
                <div className="text-right">
                  <Typography.HeaderMono className="text-[10px] text-primary font-bold">
                    {landmark.bookingCount} {t("bookings")}
                  </Typography.HeaderMono>
                </div>
              </div>

              <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden shadow-inner">
                <div
                  className="gold-gradient h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>

      {/* <CardFooter>
        <button className="w-full text-[10px] font-mono text-primary/60 hover:text-primary transition-colors uppercase tracking-[0.3em]">
          {t("download_report")}
        </button>
      </CardFooter> */}
    </Card>
  );
}

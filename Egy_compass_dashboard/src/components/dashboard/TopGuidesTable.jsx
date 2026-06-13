"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card, CardHeader, CardContent } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Avatar } from "@/src/components/shared/ui/Avatar";
import { useRouter } from "@/src/i18n/navigation";

/**
 * Guide Leaderboard Component
 * Displays a list of top-performing guides with their metrics.
 */
export function TopGuidesTable({ guides }) {
  const t = useTranslations("Dashboard");
  const router = useRouter();

  if (!guides) return null;

  return (
    <Card>
      <CardHeader 
        title={t("guide_performance")}
        description={t("operational_metrics")}
      />

      <CardContent className="overflow-x-auto -mx-2 sm:mx-0">
        <table className="w-full text-left rtl:text-right min-w-[500px]">
          <thead>
            <tr className="border-b border-outline-variant/10">
              <th className="pb-4">
                <Typography.HeaderMono className="text-[9px] opacity-40 uppercase tracking-widest px-2">
                  {t("guide")}
                </Typography.HeaderMono>
              </th>
              <th className="pb-4">
                <Typography.HeaderMono className="text-[9px] opacity-40 uppercase tracking-widest">
                  {t("rating")}
                </Typography.HeaderMono>
              </th>
              <th className="pb-4">
                <Typography.HeaderMono className="text-[9px] opacity-40 uppercase tracking-widest">
                  {t("trips")}
                </Typography.HeaderMono>
              </th>
              <th className="pb-4">
                <Typography.HeaderMono className="text-[9px] opacity-40 uppercase tracking-widest">
                  {t("status_label")}
                </Typography.HeaderMono>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {guides.map((guide, index) => (
              <tr 
                key={index} 
                className="group hover:bg-surface-container/50 transition-colors cursor-pointer"
                onClick={() => router.push(`/guides/${guide.slug || guide.id}`)}
              >
                <td className="py-4 px-2">
                  <div className="flex items-center gap-3">
                    <Avatar 
                      src={guide.avatar} 
                      name={guide.name} 
                      size="md"
                    />
                    <div>
                      <Typography.Body className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors">
                        {guide.name}
                      </Typography.Body>
                      <Typography.Body className="text-[10px] opacity-40 font-mono text-start">
                        #EC-{Math.floor(Math.random() * 9000) + 1000}
                      </Typography.Body>
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-1.5 text-primary">
                    <Star size={12} fill="currentColor" strokeWidth={0} />
                    <Typography.HeaderMono className="text-xs font-bold">
                      {guide.avgRating.toFixed(1)}
                    </Typography.HeaderMono>
                  </div>
                </td>
                <td className="py-4">
                  <Typography.HeaderMono className="text-xs">
                    {guide.completedTours}
                  </Typography.HeaderMono>
                </td>
                <td className="py-4">
                  <Badge variant={index % 2 === 0 ? "success" : "neutral"}>
                    {index % 2 === 0 ? t("status_active") : t("status_off_duty")}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

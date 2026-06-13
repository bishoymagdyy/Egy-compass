import React from "react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card } from "@/src/components/shared/ui/Card";
import { useSimilarLandmarks } from "@/src/modules/landmarks/hooks/useLandmarks";
import { PanelNotice, PanelError } from "./Common";
import { useTranslations } from "next-intl";

/**
 * Relational Artifacts Panel
 * Displays similar landmarks based on backend recommendations.
 */
export function SimilarPanel({ landmarkId }) {
  const t = useTranslations("Landmarks");
  const { data, isLoading, isError, refetch } = useSimilarLandmarks(landmarkId, 6);
  const similarities = data || [];

  return (
    <Card className="p-8 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-6">
      <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold">{t("similar.title")}</Typography.HeaderMono>

      {isLoading && <PanelNotice>{t("similar.searching")}</PanelNotice>}
      {isError && <PanelError onRetry={refetch}>{t("similar.error_load")}</PanelError>}

      {!isLoading && !isError && similarities.length === 0 && (
        <PanelNotice>{t("similar.no_found")}</PanelNotice>
      )}

      {!isLoading && !isError && similarities.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {similarities.map((item) => (
            <Link
              href={`/landmarks/${item.slug || item._id}`}
              key={item._id}
              className="p-4 bg-surface-container rounded-xl flex items-center gap-4 border border-outline-variant/5 hover:border-primary/20 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 rounded-lg bg-primary/10 shrink-0 overflow-hidden border border-outline-variant/5">
                {item.heroImageUrl ? (
                  <img src={item.heroImageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center opacity-20">𐔰</div>
                )}
              </div>
              <div>
                <Typography.Body className="text-xs font-bold leading-tight uppercase tracking-wider mb-1 group-hover:text-primary transition-colors">{item.name}</Typography.Body>
                <Typography.Body className="text-[10px] opacity-40 font-mono tracking-tighter">
                  {t("similar.similarity_label")} {(item.similarityScore * 100).toFixed(1)}%
                </Typography.Body>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}

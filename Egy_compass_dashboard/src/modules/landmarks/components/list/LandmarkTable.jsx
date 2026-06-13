import React from "react";
import { useTranslations } from "next-intl";
import { Edit2, RefreshCw, Trash2 } from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";

/**
 * Modern Data Table for Landmarks (Extruded)
 * "The Curator's Ledger"
 */
export function LandmarkTable({ landmarks, onToggle, onDelete }) {
  const t = useTranslations("Landmarks");
  const tTags = useTranslations("Tags");
  
  return (
    <Card className="overflow-hidden bg-surface-container-low border-outline-variant/10 shadow-sm hidden md:block">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/10 bg-surface-container/50">
              <th className="px-6 py-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">{t("table.name")}</th>
              <th className="px-6 py-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">{t("table.status")}</th>
              <th className="px-6 py-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">{t("table.location")}</th>
              <th className="px-6 py-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">{t("table.price")}</th>
              <th className="px-6 py-4 font-mono text-[10px] uppercase tracking-[0.2em] opacity-40 text-right">{t("table.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {landmarks.map((landmark) => (
              <tr key={landmark._id} className="group hover:bg-surface-container transition-colors relative">
                <td className="px-6 py-4">
                  <Link href={`/landmarks/${landmark.slug || landmark._id}`} className="absolute inset-x-0 inset-y-0 z-0" />
                  <div className="flex items-center gap-3 relative z-10 pointer-events-none">
                    <img src={landmark.heroImageUrl || "/placeholder-landmark.jpg"} className="w-10 h-10 rounded-lg object-cover border border-outline-variant/10" />
                    <div>
                      <Typography.Body className="text-sm font-semibold leading-tight">{landmark.name}</Typography.Body>
                      <Typography.Body className="text-[10px] opacity-40">{landmark.tags?.map(tag => tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag).join(', ')}</Typography.Body>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 relative z-10 pointer-events-none">
                  <Badge className={landmark.isActive ? "bg-success/10 text-success border-success/20" : "bg-error/10 text-error border-error/20"}>
                    {landmark.isActive ? t("status_active") : t("status_inactive")}
                  </Badge>
                </td>
                <td className="px-6 py-4 relative z-10 pointer-events-none">
                  <Typography.Body className="text-xs opacity-60">
                    {landmark.location?.city}, {landmark.location?.country || "Egypt"}
                  </Typography.Body>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-primary font-bold relative z-10 pointer-events-none">
                  {landmark.ticketPrice} EGP
                </td>
                <td className="px-6 py-4 text-right relative z-10">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/landmarks/${landmark.slug || landmark._id}/edit`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-on-surface/40 hover:text-primary">
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                    {landmark.isActive ? (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-on-surface/40 hover:text-error transition-colors" onClick={() => onDelete(landmark._id)} title={t("actions.delete")}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-on-surface/40 hover:text-primary transition-colors" onClick={() => onToggle(landmark._id)} title={t("actions.activate")}>
                        <RefreshCw className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

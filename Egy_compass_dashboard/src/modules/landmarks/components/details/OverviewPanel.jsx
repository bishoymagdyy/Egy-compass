import React from "react";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";

/**
 * Operational Overview Panel
 * Displays metadata and description summary.
 */
export function OverviewPanel({ landmark }) {
   const t = useTranslations("Landmarks");
   const tTags = useTranslations("Tags");

   return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         <Card className="p-8 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-6">
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold">{t("details.indexed_metadata")}</Typography.HeaderMono>
            <div className="space-y-4">
               <div className="flex justify-between border-b border-outline-variant/5 pb-4">
                  <span className="opacity-40 uppercase text-[10px] tracking-widest font-mono">{t("table.location")}</span>
                  <span className="text-primary font-serif italic text-sm">
                    {landmark.location?.city}, {landmark.location?.country || "Egypt"}
                  </span>
               </div>
               <div className="flex justify-between border-b border-outline-variant/5 pb-4">
                  <span className="opacity-40 uppercase text-[10px] tracking-widest font-mono">{t("details.core_valuation")}</span>
                  <span className="text-primary font-bold font-mono text-sm">{landmark.ticketPrice} EGP</span>
               </div>
               <div className="flex justify-between border-b border-outline-variant/5 pb-4">
                  <span className="opacity-40 uppercase text-[10px] tracking-widest font-mono">{t("details.tags_registry")}</span>
                  <div className="flex gap-2">
                     {landmark.tags?.map(tag => (
                        <Badge key={tag} className="bg-primary/5 text-primary border-primary/10 text-[9px] uppercase">{tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag}</Badge>
                     ))}
                  </div>
               </div>
            </div>
         </Card>

<Card className="p-8 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-6">
             <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold">{t("details.archive_summary")}</Typography.HeaderMono>
             <Typography.Body className="text-sm opacity-60 leading-relaxed italic">
                {landmark.description?.slice(0, 250) || t("details.no_description")}...
             </Typography.Body>
            <Link href={`/landmarks/${landmark.slug || landmark._id}/edit`}>
               <Button variant="link" className="text-primary p-0 text-xs font-mono uppercase tracking-widest hover:tracking-[0.2em] transition-all">
                  {t("details.read_full_manuscript")}
               </Button>
            </Link>
         </Card>
      </div>
   );
}

/**
 * Local button shim since we're in a standalone file
 */
function Button({ variant, className, children, ...props }) {
  if (variant === "link") {
    return <button className={cn("text-primary hover:underline", className)} {...props}>{children}</button>;
  }
  return <button className={className} {...props}>{children}</button>;
}

// Better yet, import the actual button from shared
import { Button as SharedButton } from "@/src/components/shared/ui/Button";
import { cn } from "@/src/utils/cn";

// Replace local Button with SharedButton in the component

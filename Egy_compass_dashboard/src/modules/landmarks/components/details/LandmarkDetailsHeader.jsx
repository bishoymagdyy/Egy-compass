import React from "react";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Settings, Clock } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Badge } from "@/src/components/shared/ui/Badge";
import { cn } from "@/src/utils/cn";

/**
 * Landmark Immersive Header
 * Handles hero visuals and primary dashboard actions.
 */
export function LandmarkDetailsHeader({ landmark, onManageAccess }) {
  const t = useTranslations("Landmarks");
  
  return (
    <div className="relative -mt-4 md:-mt-8 -mx-4 md:-mx-8 h-80 overflow-hidden group">
       <img 
         src={landmark.heroImageUrl || "/placeholder-landmark.jpg"} 
         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" 
         alt={landmark.name}
       />
       <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
       
       <div className="absolute inset-x-8 bottom-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-6">
             <div className="w-24 h-24 rounded-2xl border-2 border-primary/20 p-1 bg-background overflow-hidden shadow-2xl">
                <img 
                  src={landmark.heroImageUrl || "/placeholder-landmark.jpg"} 
                  className="w-full h-full object-cover rounded-xl" 
                  alt="Avatar"
                />
             </div>
             <div>
                <div className="flex items-center gap-2 mb-2">
                   <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[8px] tracking-widest font-bold">
                      {t("details.archive_no")} {landmark._id.slice(-6).toUpperCase()}
                   </Badge>
                   <Badge className={cn(
                     "uppercase text-[8px] tracking-widest font-bold", 
                     landmark.isActive ? "bg-success/20 text-success" : "bg-error/20 text-error"
                   )}>
                      {landmark.isActive ? t("details.active_relic") : t("details.archived_relic")}
                   </Badge>
                </div>
                <Typography.Headline level={1} className="text-4xl font-serif italic text-primary leading-tight mb-1">
                   {landmark.name}
                </Typography.Headline>
                <Typography.Body className="opacity-60 text-sm flex items-center gap-2 font-mono uppercase tracking-widest">
                   <Clock className="w-3.5 h-3.5 text-primary" />
                   {landmark.openingHours || t("details.hours_not_indexed")}
                </Typography.Body>
             </div>
          </div>

          <div className="flex items-center gap-3">
             <Link href={`/landmarks/${landmark.slug || landmark._id}/edit`}>
                <Button variant="surface" className="bg-background/80 backdrop-blur-md border-outline-variant/10 shadow-xl rounded-xl">
                   <Settings className="w-4 h-4 mr-2" />
                   {t("actions.edit")}
                </Button>
             </Link>
             <Button
               variant="primary"
               className="shadow-xl shadow-primary/20 rounded-xl"
               onClick={onManageAccess}
             >
                {t("details.manage_access")}
             </Button>
          </div>
       </div>

       <Link href="/landmarks" className="absolute top-8 left-8">
          <Button variant="surface" size="icon" className="bg-background/80 backdrop-blur-md border-outline-variant/10 shadow-xl rounded-xl">
             <ArrowLeft className="w-4 h-4" />
          </Button>
       </Link>
    </div>
  );
}

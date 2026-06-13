import React from "react";
import { useTranslations } from "next-intl";
import { MapPin, Edit2, RefreshCw, Trash2 } from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";
import { cn } from "@/src/utils/cn";

/**
 * Modern Landmark Card Component
 * "The Curator's Miniature"
 */
export function LandmarkCard({ landmark, onToggle, onDelete }) {
  const t = useTranslations("Landmarks");
  const tTags = useTranslations("Tags");
  
  return (
    <Card className="group flex flex-col bg-surface-container-low border-outline-variant/5 hover:border-primary/20 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 relative">
      <Link href={`/landmarks/${landmark.slug || landmark._id}`} className="absolute inset-0 z-0" />
      
      {/* Thumbnail Area */}
      <div className="relative aspect-[4/3] overflow-hidden pointer-events-none">
        <img 
          src={landmark.heroImageUrl || "/placeholder-landmark.jpg"} 
          alt={landmark.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* Quick Badges */}
        <div className="absolute top-3 inset-x-3 flex justify-between items-start pointer-events-none">
          <Badge className={cn(
            "backdrop-blur-md shadow-lg",
            landmark.isActive ? "bg-success/80" : "bg-error/80"
          )}>
            {landmark.isActive ? t("status_active") : t("status_inactive")}
          </Badge>
          
          <div className="flex gap-1">
            {landmark.tags?.slice(0, 1).map(tag => (
              <Badge key={tag} className="bg-primary/80 backdrop-blur-md text-on-primary shadow-lg uppercase text-[8px] tracking-[0.2em] font-bold">
                {tTags.has?.(tag.toLowerCase()) ? tTags(tag.toLowerCase()) : tag}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 flex flex-col grow relative z-10 pointer-events-none">
        <div className="flex-1">
          <Typography.Body className="font-serif italic text-primary/80 text-xs mb-1">
            {landmark.location?.city}, {landmark.location?.country || "Egypt"}
          </Typography.Body>
          <Typography.Body className="font-semibold text-sm leading-tight mb-2 group-hover:text-primary transition-colors">
            {landmark.name}
          </Typography.Body>
          
          <div className="flex items-center gap-3 text-[10px] opacity-40 font-mono uppercase tracking-widest mb-4">
             <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-primary" />
                {t("table.location")}
             </div>
             <div className="grow" />
             <div className="text-primary font-bold">
                {landmark.ticketPrice} EGP
             </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="pt-3 border-t border-outline-variant/10 flex items-center justify-between pointer-events-auto">
           <Link href={`/landmarks/${landmark.slug || landmark._id}/edit`} className="grow">
              <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-mono uppercase tracking-widest opacity-60 hover:opacity-100 hover:text-primary p-0">
                <Edit2 className="w-3.5 h-3.5 mr-2" />
                {t("actions.edit")}
              </Button>
           </Link>

            <div className="flex items-center gap-1">
              {landmark.isActive ? (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-on-surface/40 hover:text-error transition-colors"
                  onClick={onDelete}
                  title={t("actions.delete")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-on-surface/40 hover:text-primary transition-colors"
                  onClick={onToggle}
                  title={t("actions.activate")}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
        </div>
      </div>
    </Card>
  );
}
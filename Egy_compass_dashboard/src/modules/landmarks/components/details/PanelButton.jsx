import React from "react";
import { ChevronRight } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

/**
 * Shared logic for side-panel navigation buttons
 */
export function PanelButton({ icon, label, active, onClick }) {
   return (
      <button
         onClick={onClick}
         className={cn(
            "w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all group border",
            active 
               ? "bg-primary/10 border-primary/30 text-primary shadow-lg shadow-primary/5" 
               : "bg-surface-container-low border-outline-variant/5 text-on-surface/40 hover:bg-surface-container hover:text-on-surface/60"
         )}
      >
         <div className="flex items-center gap-4">
            <div className={cn("transition-colors", active ? "text-primary" : "text-inherit group-hover:text-primary")}>
               {icon}
            </div>
            <Typography.Body className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold">
               {label}
            </Typography.Body>
         </div>
         <ChevronRight className={cn("w-4 h-4 transition-transform", active ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-40")} />
      </button>
   );
}

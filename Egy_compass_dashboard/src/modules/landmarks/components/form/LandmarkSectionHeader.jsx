import React from "react";
import { Typography } from "@/src/components/shared/ui/Typography";

export function LandmarkSectionHeader({ icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
        <div className="text-primary">{icon}</div>
      </div>
      <div>
        <Typography.Body className="font-bold text-sm leading-tight text-on-surface">
          {title}
        </Typography.Body>
        <Typography.Body className="text-[10px] opacity-40 uppercase tracking-[0.1em]">
          {subtitle}
        </Typography.Body>
      </div>
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Map, Tent, Users } from "lucide-react";

/**
 * Guide Portal - Home Segment
 * 
 * This is the landing page for 'Guide' role users.
 * It's distinct from the Admin Overview to focus on field operations.
 */
export default function GuideDashboardPage() {
  const t = useTranslations("Nav");

  return (
    <main className="grow flex flex-col items-center justify-center p-8 bg-background">
      <div className="flex flex-col items-center text-center animate-in slide-in-from-bottom-4 duration-700">
        <div className="w-16 h-16 bg-tertiary/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,189,138,0.15)]">
            <Map className="text-tertiary w-8 h-8" />
        </div>
        
        <Typography.Headline level={1} className="mb-4 text-tertiary">
            Assigned Operations: Active
        </Typography.Headline>
        
        <Typography.Body className="max-w-md opacity-60 mb-10">
            Welcome, Field Operative. Your assigned itineraries and tourist groups are synchronized 
            with the High Priest's Archives. Prepare for your next journey.
        </Typography.Body>
        
        {/* Quick View Stats for Guides */}
        <div className="grid grid-cols-2 gap-6 w-full max-w-sm mb-12">
            <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/10">
                <Tent className="text-tertiary w-5 h-5 mb-2 mx-auto" />
                <p className="text-2xl font-serif">12</p>
                <p className="text-[10px] uppercase tracking-widest opacity-40">Active Trips</p>
            </div>
            <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/10">
                <Users className="text-tertiary w-5 h-5 mb-2 mx-auto" />
                <p className="text-2xl font-serif">45</p>
                <p className="text-[10px] uppercase tracking-widest opacity-40">Tourists</p>
            </div>
        </div>

        <div className="flex gap-4">
            <div className="h-[1px] w-8 bg-tertiary/30 my-auto" />
            <span className="font-mono text-[10px] uppercase tracking-[0.5em] text-tertiary/80">
                Operational Status: Synchronized
            </span>
            <div className="h-[1px] w-8 bg-tertiary/30 my-auto" />
        </div>
      </div>
    </main>
  );
}

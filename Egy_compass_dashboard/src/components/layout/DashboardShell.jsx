"use client";

import React from "react";
import { Sidebar } from "@/src/components/layout/Sidebar";
import { Header } from "@/src/components/layout/Header";
import { useUIStore } from "@/src/stores/uiStore";
import { cn } from "@/src/utils/cn";

export function DashboardShell({ children }) {
  const { isDesktopSidebarCollapsed } = useUIStore();

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <Sidebar />

      <div
        className={cn(
          "flex flex-col grow transition-all duration-300 ms-0 md:ms-20",
          isDesktopSidebarCollapsed ? "lg:ms-20" : "lg:ms-72"
        )}
      >
        <Header />

        <div className="grow w-full min-w-0 max-w-[1600px] mx-auto p-4 md:p-8 selection:bg-primary/30">
          {children}
        </div>

        {/* <footer className="w-full px-8 py-6 flex justify-between items-center border-t border-outline-variant/10 opacity-30 mt-auto">
          <p className="font-mono text-[9px] uppercase tracking-widest leading-none">
            Egy-Compass Digital Heritage Ecosystem
          </p>
          <p className="font-mono text-[9px] uppercase tracking-widest leading-none">
            v2.4.0 — Core Stable
          </p>
        </footer> */}
      </div>
    </div>
  );
}

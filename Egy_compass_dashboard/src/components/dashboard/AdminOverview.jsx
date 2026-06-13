"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { KPIStats } from "@/src/components/dashboard/KPIStats";
import { RevenueChart } from "@/src/components/dashboard/RevenueChart";
import { LandmarkDistribution } from "@/src/components/dashboard/LandmarkDistribution";
import { TopGuidesTable } from "@/src/components/dashboard/TopGuidesTable";
import { BookingStatusChart } from "@/src/components/dashboard/BookingStatusChart";
import { AnalyticsChart } from "@/src/components/dashboard/RevenueChart";
import { useOverviewData } from "@/src/hooks/useAnalytics";
import { Loader2, AlertCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { cn } from "@/src/utils/cn";

/**
 * Admin Overview Component
 * Assembles the Stitch-inspired analytics modules into a responsive grid.
 */
export function AdminOverview() {
  const t = useTranslations("Dashboard");
  const [period, setPeriod] = useState('daily');
  const [dateRange, setDateRange] = useState({
    start: null,
    end: null
  });

  const { 
    stats, 
    revenue, 
    landmarks, 
    guides, 
    userGrowth,
    isLoading, 
    isError, 
    isFetching,
    refetchAll 
  } = useOverviewData(period, dateRange.start, dateRange.end);

  const handleDateChange = (type, value) => {
    setDateRange(prev => ({ ...prev, [type]: value }));
  };

  const hasData = stats || revenue?.length > 0 || landmarks?.length > 0 || guides?.length > 0;
  const allLoading = isLoading && !hasData;

  if (allLoading) {
    return (
      <div className="grow flex flex-col items-center justify-center p-8 bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <Typography.HeaderMono className="text-xs uppercase tracking-[0.3em] opacity-40">
          {t("loading")}
        </Typography.HeaderMono>
      </div>
    );
  }

  const hasAnyData = stats || revenue?.length > 0 || landmarks?.length > 0 || guides?.length > 0;
  const hasPartialError = isError && hasAnyData;

  if (isError && !hasAnyData) {
    return (
      <div className="grow flex flex-col items-center justify-center p-8 bg-background">
        <div className="p-6 bg-error/10 border border-error/20 rounded-2xl flex flex-col items-center text-center max-w-sm">
          <AlertCircle className="w-12 h-12 text-error mb-4" />
          <Typography.Headline level={2} className="text-error mb-2">
            {t("error_system_failure")}
          </Typography.Headline>
          <Typography.Body className="opacity-60 mb-6">
            {t("error_connection_lost")}
          </Typography.Body>
          <Button 
            variant="outline" 
            className="border-error/30 text-error hover:bg-error/10"
            onClick={refetchAll}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("btn_reconnect")}
          </Button>
        </div>
      </div>
    );
  }

  const showPartialErrorBanner = hasPartialError;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Partial Error Banner */}
      {showPartialErrorBanner && (
        <div className="p-4 bg-warning/10 border border-warning/20 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <Typography.Body className="text-sm">
              {t("error_partial_refresh")}
            </Typography.Body>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-warning hover:bg-warning/10"
            onClick={refetchAll}
            disabled={isFetching}
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", isFetching && "animate-spin")} />
            {t("btn_retry")}
          </Button>
        </div>
      )}

      {/* KPI Row */}
      <KPIStats data={stats} />

      {/* Main Analytics Row: Unified Chart Hub (Full Width for breathing room) */}
      <div className="w-full">
        <AnalyticsChart 
          revenueData={revenue}
          growthData={userGrowth}
          period={period} 
          onPeriodChange={setPeriod} 
          startDate={dateRange.start}
          endDate={dateRange.end}
          onDateChange={handleDateChange}
        />
      </div>

      {/* Operational Distribution row: Donut & Landmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <BookingStatusChart data={stats?.bookingsByStatus} />
        <LandmarkDistribution landmarks={landmarks} />
      </div>

      {/* Performance Grid: Guide Leaderboard */}
      <div className="w-full">
        <TopGuidesTable guides={guides} />
      </div>

      {/* Ecosystem Footer & Secondary Stats */}
      <div className="pt-12 border-t border-outline-variant/10">
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-6 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
          <div className="text-center">
            <Typography.HeaderMono className="text-[10px] uppercase tracking-widest mb-1">{t("total_landmarks")}</Typography.HeaderMono>
            <Typography.Body className="text-xl font-headline italic">{stats?.totalLandmarks || 0}</Typography.Body>
          </div>
          <div className="text-center">
            <Typography.HeaderMono className="text-[10px] uppercase tracking-widest mb-1">{t("total_guides")}</Typography.HeaderMono>
            <Typography.Body className="text-xl font-headline italic">{stats?.totalGuides || 0}</Typography.Body>
          </div>
        </div>
        
        <div className="text-center">
          <Typography.HeaderMono className="text-[10px] opacity-30 uppercase tracking-[0.5em]">
            {t("ecosystem_footer")}
          </Typography.HeaderMono>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Ticket, 
  DollarSign, 
  MapPin,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";
import { useTranslations } from "next-intl";

import { Badge } from "@/src/components/shared/ui/Badge";

/**
 * KPIStats Component
 * Renders the top row of stat cards for the overview dashboard.
 */
export function KPIStats({ data }) {
  const t = useTranslations("Dashboard");

  if (!data) return null;

  const growth = data.growth || { revenue: 0, bookings: 0, tourists: 0 };

  const formatTrend = (value) => {
    if (value === 0) return t("trend_stable", { fallback: "Stable" });
    return `${value > 0 ? "+" : ""}${value}%`;
  };

  const STATS = [
    {
      id: 'revenue',
      label: t('total_revenue'),
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(data.totalRevenue || 0),
      trend: formatTrend(growth.revenue),
      isPositive: growth.revenue > 0 ? true : (growth.revenue < 0 ? false : null),
      icon: DollarSign,
      color: 'border-primary',
      iconColor: 'text-primary'
    },
    {
      id: 'bookings',
      label: t('active_bookings'),
      value: (data.totalBookings || 0).toLocaleString(),
      trend: formatTrend(growth.bookings),
      isPositive: growth.bookings > 0 ? true : (growth.bookings < 0 ? false : null),
      icon: Ticket,
      color: 'border-secondary',
      iconColor: 'text-secondary'
    },
    {
      id: 'tourists',
      label: t('total_tourists'),
      value: (data.totalTourists || 0).toLocaleString(),
      trend: formatTrend(growth.tourists),
      isPositive: growth.tourists > 0 ? true : (growth.tourists < 0 ? false : null),
      icon: Users,
      color: 'border-tertiary',
      iconColor: 'text-tertiary'
    },
    {
      id: 'pending_apps',
      label: t('pending_applications'),
      value: (data.pendingApplications || 0).toLocaleString(),
      icon: AlertCircle,
      href: '/admin/guides?status=Pending',
      color: 'border-error',
      iconColor: 'text-error',
      isWarning: (data.pendingApplications || 0) > 0
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
      {STATS.map((stat) => {
        const Icon = stat.icon;
        
        // Define badge variant based on trend
        let badgeVariant = "neutral";
        if (stat.isPositive === true) badgeVariant = "success";
        if (stat.isPositive === false) badgeVariant = "error";

        const CardContent = (
          <div 
            className={cn(
               "group p-6 rounded-2xl transition-all duration-500 hover:shadow-2xl relative overflow-hidden bg-surface-container-low border-l-4 h-full",
               stat.color,
               stat.isWarning && "bg-error/5 border-error animate-pulse-subtle"
            )}
          >
            {/* Background Texture/Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
            
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="p-2.5 rounded-xl shadow-inner bg-surface-container-high">
                <Icon size={20} className={stat.iconColor} />
              </div>
              
              {stat.trend && (
                <Badge variant={badgeVariant} className="flex items-center gap-1">
                  {stat.isPositive === true && <TrendingUp size={10} />}
                  {stat.isPositive === false && <TrendingDown size={10} />}
                  {stat.trend}
                </Badge>
              )}
            </div>
            
            <div className="relative z-10">
              <Typography.HeaderMono className="text-[10px] opacity-40 uppercase tracking-[0.2em] mb-1.5 font-bold">
                {stat.label}
              </Typography.HeaderMono>
              
              <h3 className="text-3xl font-headline italic tracking-tight text-on-surface">
                {stat.value}
              </h3>
            </div>
            
            {/* Subtle Hover Decor */}
            <div className="absolute -bottom-2 -end-2 w-12 h-12 opacity-0 group-hover:opacity-10 transition-opacity translate-x-4 translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 text-on-surface">
               <Icon size={48} />
            </div>
          </div>
        );

        if (stat.href) {
          return (
            <Link key={stat.id} href={stat.href} className="block no-underline">
              {CardContent}
            </Link>
          );
        }

        return <div key={stat.id}>{CardContent}</div>;
      })}
    </div>
  );
}

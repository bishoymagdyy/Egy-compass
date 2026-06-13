import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Select } from "@/src/components/shared/ui/Select";
import { DateRangePicker } from "@/src/components/shared/ui/DateRangePicker";
import { Card, CardHeader, CardContent } from "@/src/components/shared/ui/Card";
import { cn } from "@/src/utils/cn";

/**
 * AnalyticsChart Component
 * Unified visualization center with tabbed switching between Fiscal and Growth metrics.
 */
export function AnalyticsChart({ revenueData, growthData, period, onPeriodChange, startDate, endDate, onDateChange }) {
  const t = useTranslations("Dashboard");
  const [activeTab, setActiveTab] = useState("revenue");

  const isRevenue = activeTab === "revenue";
  const rawData = isRevenue ? revenueData : growthData;
  const dataKey = isRevenue ? "revenue" : "newUsers";

  const chartData = (() => {
    if (!Array.isArray(rawData) || rawData.length === 0) return [];

    // Fill in bits of missing timeline if range is selected
    if (startDate && endDate) {
      const allDates = [];
      const start = new Date(startDate);
      const end = new Date(endDate);

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const existing = rawData.find(item => item.date === dateStr);
        allDates.push(existing || { date: dateStr, [dataKey]: 0 });
      }
      return allDates;
    }

    return rawData;
  })();

  const hasData = chartData.length > 0;

  return (
    <Card className="h-full">
      <CardHeader
        title={
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab("revenue")}
              className={cn(
                "transition-all duration-300 pb-1 border-b-2 text-sm uppercase tracking-widest font-mono",
                isRevenue ? "border-primary text-primary" : "border-transparent text-on-surface/40 hover:text-on-surface"
              )}
            >
              {t("revenue_trajectory")}
            </button>
            <button
              onClick={() => setActiveTab("growth")}
              className={cn(
                "transition-all duration-300 pb-1 border-b-2 text-sm uppercase tracking-widest font-mono",
                !isRevenue ? "border-primary text-primary" : "border-transparent text-on-surface/40 hover:text-on-surface"
              )}
            >
              {t("growth_engine")}
            </button>
          </div>
        }
        description={isRevenue ? t("fiscal_performance_desc") : t("tourist_growth_desc")}
        actions={
          <div className="flex items-center gap-12 mt-4 sm:mt-0">
            <div className="w-32">
              <Select
                className="text-[10px] h-9"
                value={period}
                onChange={(e) => onPeriodChange(e.target.value)}
              >
                {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
                  <option key={p} value={p}>{t(`periods.${p}`, { fallback: p })}</option>
                ))}
              </Select>
            </div>

            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onChange={onDateChange}
            />
          </div>
        }
      />

      <CardContent className="ps-6">
        {!hasData ? (
          <div className="w-full h-[280px] flex flex-col items-center justify-center opacity-40">
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.2em] mb-2">
              {t("no_data")}
            </Typography.HeaderMono>
          </div>
        ) : (
          <div style={{ width: '100%', height: 280, minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="hubGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A57E50" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#A57E50" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(165,126,80,0.15)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "rgba(165,126,80,0.6)", fontSize: 9, fontFamily: "monospace" }}
                  axisLine={{ stroke: "rgba(165,126,80,0.2)" }}
                  tickLine={false}
                  tickFormatter={(val) => val.slice(5)}
                  dy={10}
                />
                <YAxis
                  tick={{ fill: "rgba(165,126,80,0.6)", fontSize: 9, fontFamily: "monospace" }}
                  axisLine={{ stroke: "rgba(165,126,80,0.2)" }}
                  tickLine={false}
                  tickFormatter={(val) => isRevenue
                    ? `$${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}`
                    : val
                  }
                  dx={-5}
                  width={45}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a1a",
                    border: "1px solid rgba(165,126,80,0.3)",
                    borderRadius: "8px",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#A57E50" }}
                  formatter={(value) => [
                    isRevenue ? `$${value}` : value,
                    isRevenue ? t("revenue_label") : t("new_tourists_label")
                  ]}
                  labelStyle={{ color: "rgba(165,126,80,0.7)", fontSize: "10px", fontFamily: "monospace" }}
                />
                <Area
                  dataKey={dataKey}
                  type="monotone"
                  stroke="#A57E50"
                  strokeWidth={2}
                  fill="url(#hubGradient)"
                  fillOpacity={1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

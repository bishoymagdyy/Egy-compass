import React, { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  Sector
} from "recharts";

import { Card, CardHeader, CardContent } from "@/src/components/shared/ui/Card";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

/**
 * Custom Active Shape for "Elite" Donut
 */
const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value } = props;

  return (
    <g>
      <text x={cx} y={cy - 5} dy={8} textAnchor="middle" fill="#A57E50" className="text-sm font-mono tracking-widest font-bold">
        {value}
      </text>
      <text x={cx} y={cy + 15} dy={8} textAnchor="middle" fill="rgba(165,126,80,0.4)" className="text-[8px] uppercase tracking-tighter">
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 12}
        outerRadius={outerRadius + 14}
        fill={fill}
      />
    </g>
  );
};

/**
 * BookingStatusChart Component
 * Visualizes the breakdown of bookings by their current status.
 */
export function BookingStatusChart({ data }) {
  const t = useTranslations("Dashboard");
  const [activeIndex, setActiveIndex] = useState(0);

  const chartData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data)
      .map(([name, value]) => ({
        name: t(`status.${name.toLowerCase()}`, { fallback: name }),
        value,
        id: name.toLowerCase()
      }))
      .filter(item => item.value > 0)
      .sort((a, b) => a.name.localeCompare(b.name)); // Enforce consistent order
  }, [data, t]);

  const total = useMemo(() => chartData.reduce((acc, curr) => acc + curr.value, 0), [chartData]);

  const COLORS = {
    confirmed: "#C5A059", // Sun-Kissed Gold (Antique Gold Leaf)
    pending: "#5F7A61",   // Dried Sage (Muted Stone Green)
    cancelled: "#944E45", // Crimson Jasper (Earthy Heritage Red)
    completed: "#4E6E81"  // Luminous Lapis (Sophisticated Blue-Grey)
  };

  const DEFAULT_COLOR = "#3C3C3C";

  const onPieEnter = (_, index) => {
    setActiveIndex(index);
  };

  if (!data) return null;

  return (
    <Card className="h-full">
      <CardHeader
        title={t("booking_distribution")}
        description={t("status_breakdown_desc")}
      />
      <CardContent className="flex flex-col items-center justify-center pb-8 border-t border-primary/5 pt-4">
        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={85}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
                onMouseEnter={onPieEnter}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[entry.id] || DEFAULT_COLOR}
                    className="hover:opacity-80 transition-opacity"
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ display: 'none' }}
              />
              <Legend
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                content={(props) => {
                  const { payload } = props;
                  // The payload entries now match chartData order due to consistent sorting
                  return (
                    <ul className="flex flex-wrap justify-center gap-6 mt-8">
                      {payload.map((entry, index) => (
                        <li
                          key={`item-${index}`}
                          className="flex items-center gap-2 cursor-pointer transition-all duration-300 group"
                          style={{ opacity: activeIndex === index ? 1 : 0.35 }}
                          onMouseEnter={() => setActiveIndex(index)}
                        >
                          <div
                            className={cn(
                              "w-2.5 h-2.5 rounded-full transition-transform duration-300",
                              activeIndex === index ? "scale-125 shadow-[0_0_10px_rgba(212,175,55,0.4)]" : "scale-100"
                            )}
                            style={{ backgroundColor: COLORS[chartData[index]?.id] || entry.color }}
                          />
                          <span className={cn(
                            "text-[10px] uppercase tracking-[0.2em] font-mono transition-colors",
                            activeIndex === index ? "text-primary font-bold" : "text-on-surface/40"
                          )}>
                            {entry.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 text-center">
          <Typography.HeaderMono className="text-[10px] opacity-20 uppercase tracking-[0.4em]">
            Total Records: {total}
          </Typography.HeaderMono>
        </div>
      </CardContent>
    </Card>
  );
}

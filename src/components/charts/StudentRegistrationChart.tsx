"use client";

import React, { useState } from "react";
import { TrendingUp, Users } from "lucide-react";

export interface DayDataPoint {
  date: string;
  label: string;
  count: number;
}

interface StudentRegistrationChartProps {
  data: DayDataPoint[];
  periodLabel?: string;
  totalCount?: number;
}

export default function StudentRegistrationChart({
  data,
  periodLabel = "خلال هذا الأسبوع",
  totalCount,
}: StudentRegistrationChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<DayDataPoint | null>(null);

  const counts = (data || []).map((d) => d.count);
  const total = totalCount !== undefined ? totalCount : counts.reduce((acc, c) => acc + c, 0);
  const maxCount = Math.max(...counts, 1);

  // SVG dimensions
  const height = 150;
  const paddingX = 24;
  const paddingTop = 20;
  const paddingBottom = 28;
  const chartHeight = height - paddingTop - paddingBottom;
  const width = Math.max(500, (data?.length || 7) * 50);

  // Calculate coordinates for SVG path
  const points = (data || []).map((d, i) => {
    const x =
      data.length > 1
        ? paddingX + (i / (data.length - 1)) * (width - paddingX * 2)
        : width / 2;
    const y = paddingTop + chartHeight - (d.count / maxCount) * chartHeight;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const areaD =
    points.length > 1
      ? `${pathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
      : "";

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-3">
      {/* Minimal Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-[#123D3A]/10 text-[#123D3A]">
            <TrendingUp className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-xs sm:text-sm font-black text-slate-800">
            إحصائيات طلبات الطلاب
          </h3>
          <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
            ({periodLabel})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500">الإجمالي:</span>
          <span className="text-xs sm:text-sm font-black text-[#123D3A] font-mono px-2 py-0.5 rounded-lg bg-[#123D3A]/5 border border-[#123D3A]/10">
            {total} طلب
          </span>
        </div>
      </div>

      {/* Chart SVG */}
      {!data || data.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-slate-400 text-xs font-medium">
          لا توجد بيانات متاحة {periodLabel}
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto select-none pt-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-32 sm:h-36 min-w-[360px]"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="talaqi-area-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#123D3A" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#123D3A" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Subtle horizontal grid line */}
            <line
              x1={paddingX}
              y1={paddingTop + chartHeight}
              x2={width - paddingX}
              y2={paddingTop + chartHeight}
              stroke="#e2e8f0"
              strokeWidth="1"
            />

            {/* Area Fill */}
            {areaD && <path d={areaD} fill="url(#talaqi-area-gradient)" />}

            {/* Line Stroke */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#123D3A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Points & Labels */}
            {points.map((pt, i) => {
              const isHovered = hoveredPoint?.date === pt.date;

              return (
                <g key={i}>
                  {/* Point circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 5 : 3.5}
                    fill={isHovered ? "#123D3A" : "#ffffff"}
                    stroke="#123D3A"
                    strokeWidth={isHovered ? 2.5 : 2}
                    className="transition-all duration-150 cursor-pointer"
                  />

                  {/* X-axis label */}
                  <text
                    x={pt.x}
                    y={height - 6}
                    textAnchor="middle"
                    className="text-[10px] font-bold fill-slate-400 font-sans select-none"
                  >
                    {pt.label}
                  </text>

                  {/* Hover detector */}
                  <rect
                    x={pt.x - 14}
                    y={paddingTop}
                    width="28"
                    height={chartHeight + 10}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPoint(pt)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                </g>
              );
            })}
          </svg>

          {/* Minimal Tooltip on Hover */}
          {hoveredPoint && (
            <div className="absolute top-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2.5 py-1 rounded-lg shadow-lg text-[11px] font-bold flex items-center gap-1.5 pointer-events-none transition-all border border-slate-700">
              <span>{hoveredPoint.label}:</span>
              <span className="text-emerald-400 font-mono font-black">
                {hoveredPoint.count} طلب
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

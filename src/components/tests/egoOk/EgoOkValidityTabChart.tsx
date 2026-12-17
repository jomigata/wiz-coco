'use client';

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

import {
  buildValidityScaleDisplayRows,
  validityStatusChartValue,
  type ValidityScaleId,
} from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile, ValidityTraffic } from '@/lib/egoOkValidity';

function statusFill(status: 'normal' | 'caution' | 'invalid'): string {
  if (status === 'normal') return '#34d399';
  if (status === 'caution') return '#facc15';
  return '#ef4444';
}

function overallRingStroke(overall: ValidityTraffic): string {
  if (overall === 'normal') return '#34d399';
  if (overall === 'caution') return '#facc15';
  return '#ef4444';
}

function overallLabel(overall: ValidityTraffic): string {
  if (overall === 'normal') return '유효';
  if (overall === 'caution') return '주의';
  return '무효';
}

function overallRingOffset(overall: ValidityTraffic, circumference: number): number {
  if (overall === 'normal') return 0;
  if (overall === 'caution') return circumference * 0.28;
  return circumference * 0.55;
}

/** 타당도 탭 전용 — 종합 링 + 지표 막대 (퍼센트 행 없음) */
export default function EgoOkValidityTabChart({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);
  const chartData = rows.map((row) => ({
    id: row.id as ValidityScaleId,
    name: row.shortLabel,
    value: validityStatusChartValue(row.status),
    fill: statusFill(row.status),
  }));

  const ring = overallRingStroke(validity.overall);
  const circumference = 2 * Math.PI * 42;

  return (
    <div className="flex w-full max-w-[12.5rem] shrink-0 flex-col items-center gap-3 sm:max-w-[13.5rem] sm:gap-3.5">
      <div className="relative h-[3rem] w-[3rem] sm:h-[3.25rem] sm:w-[3.25rem]">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={ring}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={overallRingOffset(validity.overall, circumference)}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">종합</span>
          <span className="text-xs font-extrabold text-white sm:text-sm">{overallLabel(validity.overall)}</span>
        </div>
      </div>

      <div className="h-[3.65rem] w-full sm:h-[4rem]" aria-label="지표별 타당도 상태">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} barCategoryGap="18%">
            <YAxis hide domain={[0, 100]} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
              interval={0}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false}>
              {chartData.map((entry) => (
                <Cell key={entry.id} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
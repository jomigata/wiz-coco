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
import { egoOkValidityJudgmentAccentClass } from '@/lib/egoOkValidityStatusStyle';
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

export type EgoOkValidityOverviewChartProps = {
  validity: EgoOkValidityProfile;
  /** 종합 요약(밝은 카드) vs 타당도 탭(다크) */
  variant?: 'dark' | 'light';
  showPercents?: boolean;
  className?: string;
};

export default function EgoOkValidityOverviewChart({
  validity,
  variant = 'dark',
  showPercents = true,
  className = '',
}: EgoOkValidityOverviewChartProps) {
  const rows = buildValidityScaleDisplayRows(validity);
  const chartData = rows.map((row) => ({
    id: row.id as ValidityScaleId,
    name: row.shortLabel,
    value: validityStatusChartValue(row.status),
    status: row.status,
    trustPercent: row.trustPercent,
    fill: statusFill(row.status),
  }));

  const ring = overallRingStroke(validity.overall);
  const circumference = 2 * Math.PI * 42;
  const isLight = variant === 'light';
  const trackStroke = isLight ? '#e2e8f0' : 'rgb(255 255 255 / 0.12)';
  const tickFill = isLight ? '#475569' : '#94a3b8';
  const mutedLabel = isLight ? 'text-slate-500' : 'text-slate-400';
  const strongLabel = isLight ? 'text-slate-900' : 'text-white';

  const ringSize = isLight ? 'h-[4rem] w-[4rem]' : 'h-[4.5rem] w-[4.5rem] sm:h-20 sm:w-20';
  const barHeight = isLight ? 'h-[4.75rem]' : 'h-[5.5rem] sm:h-[6rem]';
  const maxWidth = isLight ? 'max-w-full w-full' : 'max-w-[15.5rem] sm:max-w-[17rem]';

  return (
    <div
      className={`flex shrink-0 flex-col items-center gap-2 ${maxWidth} ${className}`.trim()}
    >
      <div className={`relative ${ringSize}`}>
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="42" fill="none" stroke={trackStroke} strokeWidth="10" />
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
          <span className={`text-[10px] font-bold uppercase tracking-wide ${mutedLabel}`}>종합</span>
          <span className={`text-sm font-extrabold sm:text-base ${strongLabel}`}>
            {overallLabel(validity.overall)}
          </span>
        </div>
      </div>

      <div className={`w-full ${barHeight}`} aria-label="지표별 타당도 상태">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} barCategoryGap="18%">
            <YAxis hide domain={[0, 100]} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickFill, fontSize: isLight ? 9 : 10, fontWeight: 600 }}
              interval={0}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={isLight ? 24 : 28} isAnimationActive={false}>
              {chartData.map((entry) => (
                <Cell key={entry.id} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {showPercents ? (
        <div className="grid w-full grid-cols-4 gap-0.5 px-0.5 text-center">
          {chartData.map((entry) => (
            <span
              key={`${entry.id}-pct`}
              className={`text-[9px] font-bold tabular-nums sm:text-[10px] ${egoOkValidityJudgmentAccentClass(entry.status)}`}
            >
              {entry.trustPercent}%
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
'use client';

import type { EgoOkReport, OkScaleId } from '@/lib/egoOkScoring';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  OVERVIEW_BAR_CHART_VALUE_COL_CLASS,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN,
  lifePositionBandTone,
  type LifePositionAnalysisRow,
} from '@/lib/egoOkLifePositionAnalysis';

export type OkLifeBarRowExt = {
  name: OkScaleId;
  score: number;
  label: string;
  fill: string;
  poleTag: string;
};

const OK_SCORE_AXIS_MAX = 55;

function okScoreToPct(score: number): number {
  return Math.min(100, Math.max(0, (score / OK_SCORE_AXIS_MAX) * 100));
}

function gapBarClass(band: LifePositionAnalysisRow['band']): string {
  if (band === 'favorable') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'caution') return 'bg-amber-500';
  return 'bg-rose-500';
}

function formatGapDisplay(gap: number): string {
  if (gap === 0) return '±0';
  return `${gap > 0 ? '+' : ''}${gap}`;
}

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700';

/** 속마음 개요 차트와 동일 레이아웃 — U·I 축 차이(이고 NP−CP, FC−AC) */
export function EgoOkLifePositionAxisGapChart({ axisRows }: { axisRows: LifePositionAnalysisRow[] }) {
  const rows = axisRows.filter((r) => r.id === 'u' || r.id === 'i');
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm">
      <p className="flex items-center justify-center gap-1.5 text-center text-sm font-bold leading-snug text-slate-800">
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
        <span>인생태도 축 차이</span>
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
      </p>
      <div className="mt-2 border-b border-slate-500/25" />
      <div className="pt-3">
        <OverviewBarPlot
          refPercentOnTrack={LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN * INNER_MIND_GAP_BAR_VISUAL_SCALE}
          refLabelPercent={LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN}
          rowClassName={OVERVIEW_BAR_CHART_VALUE_COL_CLASS}
        >
          {rows.map((row) => {
            const magnitude = Math.min(20, Math.abs(row.axisGap));
            return (
              <div key={row.id} className="contents">
                <span className="font-mono text-xs font-bold text-indigo-900">{row.ordinalLabel}</span>
                <div className="relative h-3 overflow-hidden rounded-full bg-[#e7ebf2] ring-1 ring-slate-500/25">
                  <div
                    className={`h-full rounded-full ${gapBarClass(row.band)}`}
                    style={{ width: `${Math.min(100, magnitude * INNER_MIND_GAP_BAR_VISUAL_SCALE)}%` }}
                  />
                </div>
                <span
                  className={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${
                    row.band === 'caution' || row.band === 'risk' ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {formatGapDisplay(row.axisGap)}
                </span>
              </div>
            );
          })}
        </OverviewBarPlot>
      </div>
    </div>
  );
}

function OkDivergingAxisRow({
  title,
  leftLabel,
  rightLabel,
  leftScore,
  rightScore,
  leftFill,
  rightFill,
  net,
}: {
  title: string;
  leftLabel: string;
  rightLabel: string;
  leftScore: number;
  rightScore: number;
  leftFill: string;
  rightFill: string;
  net: number;
}) {
  const leftPct = okScoreToPct(leftScore);
  const rightPct = okScoreToPct(rightScore);
  const netLabel = net >= 0 ? `→ ${rightLabel.split(' ')[1] ?? '긍정'}` : `→ ${leftLabel.split(' ')[1] ?? '부정'}`;

  return (
    <div className="rounded-xl bg-slate-950/40 p-3 ring-1 ring-white/10">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-semibold text-slate-200">{title}</p>
        <p className="text-[10px] text-slate-500">
          {leftScore} vs {rightScore}
          <span className="ml-1 text-indigo-200/90">{netLabel}</span>
        </p>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-end gap-1">
        <div className="flex flex-col items-end gap-1">
          <span className="font-mono text-[10px] tabular-nums text-slate-400">{leftScore}</span>
          <div className="flex h-8 w-full items-center justify-end">
            <div
              className="h-3 rounded-l-full opacity-90"
              style={{ width: `${leftPct}%`, minWidth: leftScore > 0 ? '4px' : 0, backgroundColor: leftFill }}
            />
          </div>
          <span className="text-[9px] text-slate-500">{leftLabel}</span>
        </div>
        <div className="mx-0.5 h-10 w-px shrink-0 bg-gradient-to-b from-transparent via-white/35 to-transparent" aria-hidden />
        <div className="flex flex-col items-start gap-1">
          <span className="font-mono text-[10px] tabular-nums text-slate-400">{rightScore}</span>
          <div className="flex h-8 w-full items-center justify-start">
            <div
              className="h-3 rounded-r-full opacity-90"
              style={{ width: `${rightPct}%`, minWidth: rightScore > 0 ? '4px' : 0, backgroundColor: rightFill }}
            />
          </div>
          <span className="text-[9px] text-slate-500">{rightLabel}</span>
        </div>
      </div>
    </div>
  );
}

/** 사분면 + 오케이 4척도 (카드 우측·보조) */
export function EgoOkLifePositionQuadrantCard({
  report,
  okBarRows,
}: {
  report: EgoOkReport;
  okBarRows: OkLifeBarRowExt[];
}) {
  const { kind, uAxis, iAxis } = report.lifePosition;
  const byId = Object.fromEntries(okBarRows.map((r) => [r.name, r]));
  const uMinus = byId['U-']?.score ?? 0;
  const uPlus = byId['U+']?.score ?? 0;
  const iPlus = byId['I+']?.score ?? 0;
  const iMinus = byId['I-']?.score ?? 0;
  const uPos = uAxis >= 0;
  const iPos = iAxis >= 0;
  const shellTone =
    uPos && iPos
      ? 'ring-emerald-400/50 bg-emerald-500/15'
      : !uPos && !iPos
        ? 'ring-rose-400/50 bg-rose-500/15'
        : uPos && !iPos
          ? 'ring-indigo-400/50 bg-indigo-500/15'
          : 'ring-teal-400/50 bg-teal-500/15';
  const bandTone = lifePositionBandTone(
    uPos && iPos ? 'favorable' : !uPos && !iPos ? 'risk' : 'caution',
  ).split(' ')[0];

  return (
    <div className="space-y-3">
      <div className={`rounded-xl p-3 ring-1 ${shellTone}`}>
        <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">판정</p>
        <p className={`mt-1 text-center text-base font-bold ${bandTone ?? 'text-white'}`}>{kind}</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10px]">
          {(
            [
              { q: '타인긍·자기부', on: uPos && !iPos },
              { q: '타인긍·자기긍', on: uPos && iPos },
              { q: '타인부·자기부', on: !uPos && !iPos },
              { q: '타인부·자기긍', on: !uPos && iPos },
            ] as const
          ).map((cell) => (
            <div
              key={cell.q}
              className={`rounded-lg px-2 py-2 text-center leading-tight ${
                cell.on ? 'bg-white/15 font-semibold text-white ring-1 ring-white/25' : 'bg-black/20 text-slate-500'
              }`}
            >
              {cell.q}
            </div>
          ))}
        </div>
      </div>
      <OkDivergingAxisRow
        title="오케이 타인(U)"
        leftLabel="U− 타인부정"
        rightLabel="U+ 타인긍정"
        leftScore={uMinus}
        rightScore={uPlus}
        leftFill="#818cf8"
        rightFill="#6366f1"
        net={report.okDifference.uDiff}
      />
      <OkDivergingAxisRow
        title="오케이 자기(I)"
        leftLabel="I− 자기부정"
        rightLabel="I+ 자기긍정"
        leftScore={iMinus}
        rightScore={iPlus}
        leftFill="#f43f5e"
        rightFill="#14b8a6"
        net={report.okDifference.iDiff}
      />
    </div>
  );
}
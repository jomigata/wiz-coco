'use client';

import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  OVERVIEW_BAR_CHART_VALUE_COL_CLASS,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  INNER_MIND_GAP_PCT_MILD_MAX,
  INNER_MIND_GAP_PCT_MILD_MIN,
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  INNER_MIND_GAP_PCT_NOTICE_MAX,
  INNER_MIND_GAP_PCT_URGENT_MIN,
} from '@/lib/egoOkInnerMind';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import type { LifePositionAnalysisRow } from '@/lib/egoOkLifePositionAnalysis';

function gapBarClass(band: LifePositionAnalysisRow['band']): string {
  if (band === 'aligned') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'notice') return 'bg-amber-500';
  return 'bg-rose-500';
}

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700';

/** 속마음 개요 차트와 동일 레이아웃 — NP−CP · FC−AC 차이% */
export default function EgoOkLifePositionOverviewChart({ rows }: { rows: LifePositionAnalysisRow[] }) {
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
          refPercentOnTrack={INNER_MIND_GAP_PCT_ALIGNED_MAX * INNER_MIND_GAP_BAR_VISUAL_SCALE}
          refLabelPercent={INNER_MIND_GAP_PCT_ALIGNED_MAX}
          rowClassName={OVERVIEW_BAR_CHART_VALUE_COL_CLASS}
        >
          {rows.map((row) => (
            <div key={row.id} className="contents">
              <span className="font-mono text-xs font-bold text-indigo-900">{row.chartLabel}</span>
              <div className="relative h-3 overflow-hidden rounded-full bg-[#e7ebf2] ring-1 ring-slate-500/25">
                <div
                  className={`h-full rounded-full ${gapBarClass(row.band)}`}
                  style={{ width: `${Math.min(100, row.gapPct * INNER_MIND_GAP_BAR_VISUAL_SCALE)}%` }}
                />
              </div>
              <InnerMindGapPctLabel
                okMinusEgo={row.poleGap}
                gapPct={row.gapPct}
                tone="onLight"
                attachSignToValue
                signGlyphClassName="text-sm font-black leading-none sm:text-base"
                valueClassName={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${
                  row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN ? 'text-rose-700' : 'text-emerald-700'
                }`}
              />
            </div>
          ))}
        </OverviewBarPlot>
        <div className="mt-2.5 flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[10px] font-medium text-slate-600">
          <span>
            ≤{INNER_MIND_GAP_PCT_ALIGNED_MAX}% 균형
          </span>
          <span aria-hidden>
            ·
          </span>
          <span>
            {INNER_MIND_GAP_PCT_MILD_MIN}~{INNER_MIND_GAP_PCT_MILD_MAX}%
          </span>
          <span aria-hidden>
            ·
          </span>
          <span>
            {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}%
          </span>
          <span aria-hidden>
            ·
          </span>
          <span>
            {INNER_MIND_GAP_PCT_URGENT_MIN}%+
          </span>
        </div>
      </div>
    </div>
  );
}
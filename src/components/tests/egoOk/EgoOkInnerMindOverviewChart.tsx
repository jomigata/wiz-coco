'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  EGO_OK_OVERVIEW_BAR_TRACK_BG,
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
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
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';

function gapBarClass(band: InnerMindAnalysisRow['band']): string {
  if (band === 'aligned') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'notice') return 'bg-amber-500';
  return 'bg-rose-500';
}

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700';

/** 부정성 개요 차트와 동일 레이아웃 — 막대 길이 = 차이 % × 2 (표시는 우측 실제 %) */
export default function EgoOkInnerMindOverviewChart({ rows }: { rows: InnerMindAnalysisRow[] }) {
  return (
    <div
      className={`w-[16.75rem] max-w-full shrink-0 ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
      style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
    >
      <p className="flex items-center justify-center gap-1.5 text-center text-sm font-bold leading-snug text-slate-800">
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
        <span>겉·속마음 차이</span>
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
            <div key={row.egoId} className="contents">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.egoId] }}
              >
                {row.egoShort}
              </span>
              <div
                className="relative h-3 overflow-hidden rounded-full ring-1 ring-slate-500/25"
                style={{ backgroundColor: EGO_OK_OVERVIEW_BAR_TRACK_BG }}
              >
                <div
                  className={`h-full rounded-full ${gapBarClass(row.band)}`}
                  style={{
                    width: `${Math.min(100, row.gapPct * INNER_MIND_GAP_BAR_VISUAL_SCALE)}%`,
                  }}
                />
              </div>
              <InnerMindGapPctLabel
                okMinusEgo={row.okMinusEgo}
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
        <div className="mt-3 flex flex-wrap justify-center gap-x-2 gap-y-1 text-center text-[10px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            ≤{INNER_MIND_GAP_PCT_ALIGNED_MAX}% 균형
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-sky-500" />
            {INNER_MIND_GAP_PCT_MILD_MIN}~{INNER_MIND_GAP_PCT_MILD_MAX}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
            {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
            {INNER_MIND_GAP_PCT_URGENT_MIN}%+
          </span>
        </div>
      </div>
    </div>
  );
}
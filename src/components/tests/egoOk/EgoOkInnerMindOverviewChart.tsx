'use client';

import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  EGO_OK_OVERVIEW_BAR_TRACK_BG,
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
  OVERVIEW_BAR_CHART_VALUE_COL_CLASS,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  INNER_MIND_GAP_BAND_LABEL,
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  innerMindGapBarFillClass,
  innerMindGapValueTextClass,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';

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
        <span>
          <span className="text-sky-600">겉</span>
          <span className="text-slate-800">·</span>
          <span className="text-orange-600">속마음</span>
          <span className="text-slate-800"> 차이</span>
        </span>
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
          {rows.map((row) => {
            const valueTone = innerMindGapValueTextClass(row.okMinusEgo, 'onLight');
            return (
            <div key={row.egoId} className="contents">
              <span className="font-mono text-xs font-bold text-slate-700">
                {row.egoShort}
              </span>
              <div
                className="relative h-3 overflow-hidden rounded-full ring-1 ring-slate-500/25"
                style={{ backgroundColor: EGO_OK_OVERVIEW_BAR_TRACK_BG }}
              >
                <div
                  className={`h-full rounded-full ${innerMindGapBarFillClass(row.okMinusEgo)}`}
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
                signFollowsValueColor
                signGlyphClassName={`text-sm font-black leading-none sm:text-base ${valueTone}`}
                valueClassName={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${valueTone}`}
              />
            </div>
          );
          })}
        </OverviewBarPlot>
        <p className="mt-3 text-center text-[10px] font-semibold leading-snug text-slate-600">
          {INNER_MIND_GAP_PCT_ALIGNED_MAX}%이하 ({INNER_MIND_GAP_BAND_LABEL.aligned})
        </p>
      </div>
    </div>
  );
}
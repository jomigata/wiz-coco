'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  OVERVIEW_BAR_CHART_ROW_CLASS,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  buildInnerMindGapRankTiers,
  formatInnerMindGapPct,
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  INNER_MIND_GAP_PCT_MILD_MAX,
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  INNER_MIND_GAP_PCT_NOTICE_MAX,
  INNER_MIND_GAP_PCT_URGENT_MIN,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';

function gapBarClass(band: InnerMindAnalysisRow['band']): string {
  if (band === 'aligned') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'notice') return 'bg-amber-500';
  return 'bg-rose-500';
}

/** 막대 트랙 바로 아래 — 차트 카드(#cfd6e3)·트랙(#e7ebf2) 톤 */
function InnerMindGapRankStrip({ rows }: { rows: InnerMindAnalysisRow[] }) {
  const tiers = buildInnerMindGapRankTiers(rows);
  const chainLabel = tiers.map((t) => t.rows.map((r) => r.egoShort).join(' = ')).join(' > ');
  return (
    <div className={`${OVERVIEW_BAR_CHART_ROW_CLASS} mt-0.5`}>
      <span aria-hidden />
      <div
        className="rounded-md border border-slate-500/25 bg-[#e7ebf2] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
        aria-label={`적용% 크기 순 ${chainLabel}`}
      >
        <p className="text-center text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-600/90">
          적용% 크기 순
        </p>
        <p className="mt-1 flex flex-wrap items-center justify-center gap-x-0.5 gap-y-0.5 text-center leading-none">
          {tiers.map((tier, tierIndex) => (
            <span key={`${tier.gapPct}-${tierIndex}`} className="inline-flex items-center">
              {tierIndex > 0 ? (
                <span className="px-0.5 text-[10px] font-normal text-slate-500/80" aria-hidden>
                  ›
                </span>
              ) : null}
              {tier.rows.map((row, rowIndex) => (
                <span key={row.egoId} className="inline-flex items-center">
                  {rowIndex > 0 ? (
                    <span className="px-0.5 text-[10px] font-medium text-slate-500/70" aria-hidden>
                      =
                    </span>
                  ) : null}
                  <span
                    className="font-mono text-[11px] font-bold tracking-[0.06em]"
                    style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.egoId] }}
                  >
                    {row.egoShort}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>
      <span aria-hidden />
    </div>
  );
}

/** 부정성 개요 차트와 동일 레이아웃 — 막대 길이 = 차이 % × 2 (표시는 우측 실제 %) */
export default function EgoOkInnerMindOverviewChart({ rows }: { rows: InnerMindAnalysisRow[] }) {
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm">
      <p className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-800">
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700"
          aria-hidden
        >
          ◈
        </span>
        <span>겉·속마음 차이</span>
      </p>
      <div className="mt-2 border-b border-slate-500/25" />
      <div className="pt-3">
        <OverviewBarPlot
          refPercentOnTrack={INNER_MIND_GAP_PCT_ALIGNED_MAX * INNER_MIND_GAP_BAR_VISUAL_SCALE}
          refLabelPercent={INNER_MIND_GAP_PCT_ALIGNED_MAX}
        >
          {rows.map((row) => (
            <div key={row.egoId} className="contents">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.egoId] }}
              >
                {row.egoShort}
              </span>
              <div className="relative h-3 overflow-hidden rounded-full bg-[#e7ebf2] ring-1 ring-slate-500/25">
                <div
                  className={`h-full rounded-full ${gapBarClass(row.band)}`}
                  style={{
                    width: `${Math.min(100, row.gapPct * INNER_MIND_GAP_BAR_VISUAL_SCALE)}%`,
                  }}
                />
              </div>
              <span
                className={`text-right text-xs font-bold tabular-nums ${
                  row.band === 'aligned'
                    ? 'text-emerald-700'
                    : row.band === 'mild'
                      ? 'text-sky-800'
                      : row.band === 'notice'
                        ? 'text-amber-800'
                        : 'text-rose-700'
                }`}
              >
                {formatInnerMindGapPct(row.okMinusEgo, row.gapPct)}
              </span>
            </div>
          ))}
        </OverviewBarPlot>
        <InnerMindGapRankStrip rows={rows} />
        <p className="mt-2.5 flex flex-nowrap items-center justify-center gap-x-1 text-center text-[9px] font-medium leading-snug">
          <span className="inline-flex items-center gap-1 text-emerald-800">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden />
            {INNER_MIND_GAP_PCT_ALIGNED_MAX}%이하
          </span>
          <span className="shrink-0 text-slate-400" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-sky-800">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-sky-500" aria-hidden />
            {INNER_MIND_GAP_PCT_ALIGNED_MAX + 1}~{INNER_MIND_GAP_PCT_MILD_MAX}%
          </span>
          <span className="shrink-0 text-slate-400" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-amber-900">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
            {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}%
          </span>
          <span className="shrink-0 text-slate-400" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-rose-800">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-rose-500" aria-hidden />
            {INNER_MIND_GAP_PCT_URGENT_MIN}%+
          </span>
        </p>
      </div>
    </div>
  );
}
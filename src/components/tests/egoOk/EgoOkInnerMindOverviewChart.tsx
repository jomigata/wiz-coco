'use client';

import { PLUS243_EGO_ID_COLOR, PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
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

function InnerMindGapRankStrip({ rows }: { rows: InnerMindAnalysisRow[] }) {
  const tiers = buildInnerMindGapRankTiers(rows);
  const chainLabel = tiers.map((t) => t.rows.map((r) => r.egoShort).join(' = ')).join(' > ');
  return (
    <div
      className="border-t border-white/10 pt-2"
      aria-label={`적용% 크기 순 ${chainLabel}`}
    >
      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300/95">
        적용% 크기 순
      </p>
      <p className="mt-2 flex flex-wrap items-center justify-center gap-x-1 gap-y-1.5 text-center leading-snug">
        {tiers.map((tier, tierIndex) => (
          <span key={`${tier.gapPct}-${tierIndex}`} className="inline-flex items-center">
            {tierIndex > 0 ? (
              <span className="px-1.5 text-sm font-light text-slate-400/90" aria-hidden>
                ›
              </span>
            ) : null}
            {tier.rows.map((row, rowIndex) => (
              <span key={row.egoId} className="inline-flex items-center">
                {rowIndex > 0 ? (
                  <span className="px-1 text-xs font-medium text-slate-500" aria-hidden>
                    =
                  </span>
                ) : null}
                <span
                  className="font-mono text-sm font-bold tracking-[0.06em] drop-shadow-sm"
                  style={{ color: PLUS243_EGO_ID_COLOR[row.egoId] }}
                >
                  {row.egoShort}
                </span>
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  );
}

/** 부정성 개요 차트와 동일 레이아웃 — 막대 길이 = 차이 % × 2 (표시는 우측 실제 %) */
export default function EgoOkInnerMindOverviewChart({ rows }: { rows: InnerMindAnalysisRow[] }) {
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 overflow-hidden rounded-2xl border border-slate-400/70 bg-[#cfd6e3] text-slate-800 shadow-sm">
      <div className="px-3 pb-3 pt-2.5">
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
        </div>
      </div>
      <footer className="border-t border-slate-600/50 bg-gradient-to-b from-slate-700/95 to-slate-800 px-3 pb-3 pt-2.5">
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[11px] font-semibold leading-snug sm:text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-200/95">
            <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
            {INNER_MIND_GAP_PCT_ALIGNED_MAX}%이하
          </span>
          <span className="shrink-0 text-sm text-slate-500/90" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 text-sky-200/95">
            <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" aria-hidden />
            {INNER_MIND_GAP_PCT_ALIGNED_MAX + 1}~{INNER_MIND_GAP_PCT_MILD_MAX}%
          </span>
          <span className="shrink-0 text-sm text-slate-500/90" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-200/95">
            <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" aria-hidden />
            {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}%
          </span>
          <span className="shrink-0 text-sm text-slate-500/90" aria-hidden>
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-200/95">
            <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" aria-hidden />
            {INNER_MIND_GAP_PCT_URGENT_MIN}%+
          </span>
        </p>
        <InnerMindGapRankStrip rows={rows} />
      </footer>
    </div>
  );
}
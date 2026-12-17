'use client';

import { PLUS243_EGO_ID_COLOR, PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  buildInnerMindGapRankTiers,
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  INNER_MIND_GAP_PCT_MILD_MAX,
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

/** 푸터 순위 블록 — 제목·자아 기호 동일 크기 */
const INNER_MIND_RANK_LINE_CLASS =
  'text-[15px] font-bold leading-none tracking-tight tabular-nums';
/** 티어 사이 구분(›) — 자아 글자(15px)와 수직 중앙 정렬 */
const INNER_MIND_RANK_CHEVRON_CLASS =
  'inline-flex shrink-0 items-center justify-center self-center px-0.5 text-[26px] font-medium leading-none text-slate-400/95';

function InnerMindGapRankStrip({ rows }: { rows: InnerMindAnalysisRow[] }) {
  const tiers = buildInnerMindGapRankTiers(rows);
  const chainLabel = tiers.map((t) => t.rows.map((r) => r.egoShort).join(' = ')).join(' > ');
  return (
    <div
      className="border-t border-white/10 pt-2.5"
      aria-label={`적용% 크기 순 ${chainLabel}`}
    >
      <p className={`text-center text-slate-300/95 ${INNER_MIND_RANK_LINE_CLASS}`}>적용% 크기 순</p>
      <p
        className={`mt-2 flex flex-wrap items-center justify-center gap-y-0.5 text-center ${INNER_MIND_RANK_LINE_CLASS}`}
      >
        {tiers.map((tier, tierIndex) => (
          <span key={`${tier.gapPct}-${tierIndex}`} className="inline-flex items-center justify-center">
            {tierIndex > 0 ? (
              <span className={INNER_MIND_RANK_CHEVRON_CLASS} aria-hidden>
                ›
              </span>
            ) : null}
            {tier.rows.map((row, rowIndex) => (
              <span key={row.egoId} className="inline-flex items-center">
                {rowIndex > 0 ? (
                  <span className={`px-0.5 text-slate-500/90 ${INNER_MIND_RANK_LINE_CLASS}`} aria-hidden>
                    =
                  </span>
                ) : null}
                <span
                  className={`font-mono drop-shadow-sm ${INNER_MIND_RANK_LINE_CLASS}`}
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

function InnerMindGapLegendRow() {
  const dot = 'inline-block h-[7px] w-[7px] shrink-0 rounded-full';
  const item = 'inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap';
  const sep = 'shrink-0 px-px text-[10px] font-bold leading-none text-slate-500/80';
  return (
    <p className="flex max-w-full flex-nowrap items-center justify-center gap-x-px text-[10px] font-semibold leading-none tabular-nums">
      <span className={`${item} text-emerald-200/95`}>
        <span className={`${dot} bg-emerald-500`} aria-hidden />
        {INNER_MIND_GAP_PCT_ALIGNED_MAX}%이하
      </span>
      <span className={sep} aria-hidden>
        ·
      </span>
      <span className={`${item} text-sky-200/95`}>
        <span className={`${dot} bg-sky-500`} aria-hidden />
        {INNER_MIND_GAP_PCT_ALIGNED_MAX + 1}~{INNER_MIND_GAP_PCT_MILD_MAX}%
      </span>
      <span className={sep} aria-hidden>
        ·
      </span>
      <span className={`${item} text-amber-200/95`}>
        <span className={`${dot} bg-amber-500`} aria-hidden />
        {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}%
      </span>
      <span className={sep} aria-hidden>
        ·
      </span>
      <span className={`${item} text-rose-200/95`}>
        <span className={`${dot} bg-rose-500`} aria-hidden />
        {INNER_MIND_GAP_PCT_URGENT_MIN}%+
      </span>
    </p>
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
                <InnerMindGapPctLabel
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onLight"
                  valueClassName={`text-xs font-bold tabular-nums ${
                    row.band === 'aligned'
                      ? 'text-emerald-700'
                      : row.band === 'mild'
                        ? 'text-sky-800'
                        : row.band === 'notice'
                          ? 'text-amber-800'
                          : 'text-rose-700'
                  }`}
                  className="inline-flex w-full items-baseline justify-end gap-px text-right"
                />
              </div>
            ))}
          </OverviewBarPlot>
        </div>
      </div>
      <footer className="border-t border-slate-600/50 bg-gradient-to-b from-slate-700/95 to-slate-800 px-2 pb-3 pt-2">
        <InnerMindGapLegendRow />
        <InnerMindGapRankStrip rows={rows} />
      </footer>
    </div>
  );
}
'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_BAR_VISUAL_SCALE,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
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
        <span>겉·속 차이</span>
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
                {row.gapPct}%
              </span>
            </div>
          ))}
        </OverviewBarPlot>
        <div className="mt-3 space-y-1.5 text-center text-[10px] font-medium leading-snug">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              ≤{INNER_MIND_GAP_PCT_ALIGNED_MAX}% 동일
            </span>
            <span className="text-slate-400" aria-hidden>
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-sky-800">
              <span className="inline-block h-2 w-2 rounded-full bg-sky-500" aria-hidden />
              {INNER_MIND_GAP_PCT_ALIGNED_MAX + 1}~{INNER_MIND_GAP_PCT_MILD_MAX}% 조금 주의
            </span>
            <span className="text-slate-400" aria-hidden>
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-amber-900">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" aria-hidden />
              {INNER_MIND_GAP_PCT_NOTICE_MIN}~{INNER_MIND_GAP_PCT_NOTICE_MAX}% 주의
            </span>
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1 text-rose-800">
              <span className="inline-block h-2 w-2 rounded-full bg-rose-500" aria-hidden />
              {INNER_MIND_GAP_PCT_URGENT_MIN}%+ 강한 불일치
            </span>
            <span className="text-slate-500">
              · 막대 = 차이 % ×{INNER_MIND_GAP_BAR_VISUAL_SCALE}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
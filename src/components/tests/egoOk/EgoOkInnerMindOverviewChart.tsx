'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  INNER_MIND_GAP_PCT_URGENT_MIN,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';

const GAP_PCT_SCALE_MAX = 30;

function gapBarClass(band: InnerMindAnalysisRow['band']): string {
  if (band === 'aligned') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'notice') return 'bg-amber-500';
  return 'bg-rose-500';
}

/** 부정성 개요 차트와 동일 16.75rem 밝은 카드 — 겉·속 점수 차(|차이|) */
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
        <div className="relative space-y-2.5">
          <div
            className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-emerald-600/75"
            style={{ left: `${(INNER_MIND_GAP_PCT_ALIGNED_MAX / GAP_PCT_SCALE_MAX) * 100}%` }}
            aria-hidden
          />
          <p
            className="pointer-events-none absolute -top-0.5 z-10 -translate-x-1/2 text-[9px] font-semibold text-emerald-800"
            style={{ left: `${(INNER_MIND_GAP_PCT_ALIGNED_MAX / GAP_PCT_SCALE_MAX) * 100}%` }}
          >
            {INNER_MIND_GAP_PCT_ALIGNED_MAX}%
          </p>
          {rows.map((row) => {
            const barPct = Math.min(100, Math.round((row.gapPct / GAP_PCT_SCALE_MAX) * 100));
            return (
              <div key={row.egoId} className="grid grid-cols-[2.25rem_1fr_3.5rem] items-center gap-2">
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.egoId] }}
                >
                  {row.egoShort}
                </span>
                <div className="relative h-3 overflow-hidden rounded-full bg-[#e7ebf2] ring-1 ring-slate-500/25">
                  <div
                    className={`h-full rounded-full ${gapBarClass(row.band)}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <span
                  className={`text-right text-[11px] font-bold leading-tight tabular-nums ${
                    row.band === 'aligned'
                      ? 'text-emerald-700'
                      : row.band === 'mild'
                        ? 'text-sky-800'
                        : row.band === 'notice'
                          ? 'text-amber-800'
                          : 'text-rose-700'
                  }`}
                >
                  {row.absGap}
                  <span className="block text-[10px] font-semibold">({row.gapPct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] leading-snug text-slate-600">
          막대 = 차이 % · {INNER_MIND_GAP_PCT_ALIGNED_MAX}% 이하 동일 · {INNER_MIND_GAP_PCT_URGENT_MIN}%↑ 강한 불일치
        </p>
      </div>
    </div>
  );
}
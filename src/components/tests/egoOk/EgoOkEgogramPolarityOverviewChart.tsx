'use client';

import type { EgogramNegativeBand, EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';

const RESULTS_VIS_TITLE =
  'bg-white/[0.03] px-3 py-2.5 text-sm font-bold leading-snug text-slate-100 sm:text-base';

function negativeBarClass(band: EgogramNegativeBand): string {
  if (band === 'within40') return 'bg-emerald-500';
  if (band === '41-45' || band === '46-50') return 'bg-amber-500';
  if (band === '51-55') return 'bg-orange-500';
  return 'bg-rose-500';
}

export default function EgoOkEgogramPolarityOverviewChart({ rows }: { rows: EgogramPolarityRow[] }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-black/15">
      <p className={`${RESULTS_VIS_TITLE} flex items-center gap-2`}>
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-rose-500/20 text-xs font-black leading-none text-rose-300"
          aria-hidden
        >
          ◈
        </span>
        <span>5자아 부정 %</span>
      </p>
      <div className="mx-3 border-b border-white/15" />
      <div className="px-3 py-3 sm:px-4 sm:py-4">
        <div className="relative space-y-2.5">
          <div
            className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-emerald-400/70"
            style={{ left: '40%' }}
            aria-hidden
          />
          <p
            className="pointer-events-none absolute -top-0.5 z-10 -translate-x-1/2 text-[9px] font-semibold text-emerald-300/90"
            style={{ left: '40%' }}
          >
            40%
          </p>
          {rows.map((row) => (
            <div key={row.id} className="grid grid-cols-[2.25rem_1fr_2.5rem] items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-200">{row.id}</span>
              <div className="relative h-3 overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-white/10">
                <div
                  className={`h-full rounded-full ${negativeBarClass(row.band)}`}
                  style={{ width: `${Math.min(100, row.negativePct)}%` }}
                />
              </div>
              <span className="text-right text-xs font-bold tabular-nums text-rose-200/95">{row.negativePct}%</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> ≤40 권장
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-500" /> 41~50
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500" /> 51%+
          </span>
        </div>
      </div>
    </div>
  );
}
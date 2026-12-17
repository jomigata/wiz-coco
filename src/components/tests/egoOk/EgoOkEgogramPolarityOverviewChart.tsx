'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  OVERVIEW_BAR_CHART_ROW_CLASS,
  overviewBarTrackRefStyle,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import type { EgogramNegativeBand, EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';

const NEG_REF_PCT = 40;

function negativeBarClass(band: EgogramNegativeBand): string {
  if (band === 'within40') return 'bg-emerald-500';
  if (band === '41-45' || band === '46-50') return 'bg-amber-500';
  if (band === '51-55') return 'bg-orange-500';
  return 'bg-rose-500';
}

/** 8번(AC) `Plus243FocusChart`와 동일한 밝은 카드 톤 */
export default function EgoOkEgogramPolarityOverviewChart({ rows }: { rows: EgogramPolarityRow[] }) {
  const ref = overviewBarTrackRefStyle(NEG_REF_PCT);
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm">
      <p className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-800">
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-rose-500/15 text-xs font-black leading-none text-rose-700"
          aria-hidden
        >
          ◈
        </span>
        <span>5자아 부정 %</span>
      </p>
      <div className="mt-2 border-b border-slate-500/25" />
      <div className="relative pt-3">
        <div
          className="pointer-events-none absolute bottom-0 top-3 z-10 w-px bg-emerald-600/75"
          style={{ left: ref.lineLeft }}
          aria-hidden
        />
        <p
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold leading-none text-emerald-800"
          style={{ left: ref.labelLeft }}
        >
          {NEG_REF_PCT}%
        </p>
        <div className={`${OVERVIEW_BAR_CHART_ROW_CLASS} pt-2`}>
          {rows.map((row) => (
            <div key={row.id} className="contents">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.id] }}
              >
                {row.id}
              </span>
              <div className="relative h-3 overflow-hidden rounded-full bg-[#e7ebf2] ring-1 ring-slate-500/25">
                <div
                  className={`h-full rounded-full ${negativeBarClass(row.band)}`}
                  style={{ width: `${Math.min(100, row.negativePct)}%` }}
                />
              </div>
              <span
                className={`text-right text-xs font-bold tabular-nums ${
                  row.negativePct <= 50 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {row.negativePct}%
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600">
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
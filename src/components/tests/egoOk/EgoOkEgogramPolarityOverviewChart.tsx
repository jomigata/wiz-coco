'use client';

import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import { EgoOkOverviewChartHoverZoom } from '@/components/tests/egoOk/egoOkOverviewChartHoverZoom';
import { OverviewBarPlot } from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  negativePctTierBarClass,
  negativePctTierTextClassOnLight,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';

const NEG_REF_PCT = 40;

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-rose-500/15 text-xs font-black leading-none text-rose-700';

const POLARITY_CARD_SHELL =
  'w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm';

function EgogramPolarityOverviewChartCard({
  rows,
  className = '',
}: {
  rows: EgogramPolarityRow[];
  className?: string;
}) {
  return (
    <div className={`${POLARITY_CARD_SHELL} ${className}`.trim()}>
      <p className="flex items-center justify-center gap-1.5 text-center text-sm font-bold leading-snug text-slate-800">
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
        <span>부정성 비율</span>
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
      </p>
      <div className="mt-2 border-b border-slate-500/25" />
      <div className="pt-3">
        <OverviewBarPlot refPercentOnTrack={NEG_REF_PCT} refLabelParenHint="권장%">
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
                  className={`h-full rounded-full ${negativePctTierBarClass(row.band)}`}
                  style={{ width: `${Math.min(100, row.negativePct)}%` }}
                />
              </div>
              <span
                className={`text-right text-xs font-bold tabular-nums ${negativePctTierTextClassOnLight(row.negativePct)}`}
              >
                {row.negativePct}%
              </span>
            </div>
          ))}
        </OverviewBarPlot>
        <div className="mt-3 flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-center text-[10px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> ≤40
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-sky-500" /> ≤50
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-orange-400" /> ≤60
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-orange-700" /> 61%+
          </span>
        </div>
      </div>
    </div>
  );
}

/** 8번(AC) `Plus243FocusChart`와 동일한 밝은 카드 톤 */
export default function EgoOkEgogramPolarityOverviewChart({ rows }: { rows: EgogramPolarityRow[] }) {
  return (
    <EgoOkOverviewChartHoverZoom
      className="w-fit max-w-full shrink-0 rounded-2xl"
      ariaLabel="부정성 비율 그래프 — 마우스를 움직이면 돋보기 렌즈로 확대"
      overlay={
        <EgogramPolarityOverviewChartCard
          rows={rows}
          className="shadow-2xl ring-2 ring-slate-500/35"
        />
      }
    >
      <EgogramPolarityOverviewChartCard rows={rows} />
    </EgoOkOverviewChartHoverZoom>
  );
}
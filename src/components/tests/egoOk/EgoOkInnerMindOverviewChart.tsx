'use client';

import { Fragment } from 'react';
import { EgoOkOverviewChartHoverZoom } from '@/components/tests/egoOk/egoOkOverviewChartHoverZoom';
import { InnerMindBidirectionalGapBar } from '@/components/tests/egoOk/InnerMindBidirectionalGapBar';
import {
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
  RefMarkLabelAtAnchor,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import { innerMindGapValueTextClass, type InnerMindAnalysisRow } from '@/lib/egoOkInnerMind';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700';

const BAR_GRID_CLASS =
  'relative grid grid-cols-[2.25rem_1fr_3.35rem] items-center gap-x-2 gap-y-2.5';

/** 0% 기준선 — 막대 열 중앙, 상·하로 그래프 밖으로 약간 돌출 */
const ZERO_LINE_CLASS =
  'pointer-events-none absolute left-1/2 top-[-3px] bottom-[-3px] z-10 w-px -translate-x-1/2 bg-emerald-600';

function InnerMindOverviewChartCard({
  rows,
  className = '',
}: {
  rows: InnerMindAnalysisRow[];
  className?: string;
}) {
  return (
    <div
      data-ego-ok-inner-mind-chart-surface
      className={`w-[16.75rem] max-w-full shrink-0 ${EGO_OK_OVERVIEW_CHART_CARD_SHELL} ${className}`.trim()}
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
        <div className="relative pt-4">
          <div
            className="pointer-events-none absolute bottom-0 left-[calc(2.25rem+0.5rem)] right-[calc(3.35rem+0.5rem)] top-4 z-10"
            aria-hidden
          >
            <div className="relative h-full">
              <div className={ZERO_LINE_CLASS} />
              <span className="absolute left-1/2 top-[-15px]">
                <RefMarkLabelAtAnchor percent={0} parenHint="기준%" />
              </span>
            </div>
          </div>
          <div className={BAR_GRID_CLASS}>
          {rows.map((row) => {
            const valueTone = innerMindGapValueTextClass(row.okMinusEgo, 'onLight');
            return (
              <Fragment key={row.egoId}>
                <span className="font-mono text-xs font-bold text-slate-700">{row.egoShort}</span>
                <InnerMindBidirectionalGapBar
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                />
                <InnerMindGapPctLabel
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onLight"
                  attachSignToValue
                  signFollowsValueColor
                  signGlyphClassName={`text-sm font-black leading-none sm:text-base ${valueTone}`}
                  valueClassName={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${valueTone}`}
                />
              </Fragment>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 겉·속 차이 — 중앙 0%, 인생태도와 동일 4단 강도 막대(− 좌 · + 우) */
export default function EgoOkInnerMindOverviewChart({ rows }: { rows: InnerMindAnalysisRow[] }) {
  return (
    <EgoOkOverviewChartHoverZoom
      className="w-fit max-w-full shrink-0 rounded-2xl"
      ariaLabel="겉·속마음 차이 그래프 — 마우스를 움직이면 돋보기 렌즈로 확대"
      overlay={
        <InnerMindOverviewChartCard rows={rows} className="shadow-2xl ring-2 ring-slate-500/35" />
      }
    >
      <InnerMindOverviewChartCard rows={rows} />
    </EgoOkOverviewChartHoverZoom>
  );
}
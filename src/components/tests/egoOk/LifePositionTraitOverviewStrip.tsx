'use client';

import { useMemo } from 'react';
import { LifePositionPoleCompoundLabel } from '@/components/tests/egoOk/LifePositionPoleLabelText';
import { TRAIT_OVERVIEW_METRIC_FRAME } from '@/components/tests/egoOk/pattern243PlusLead';
import { buildLifePositionOkgramDataSummary } from '@/lib/egoOkLifePositionAnalysis';
import type { EgoOkReport } from '@/lib/egoOkScoring';

/** 종합 해석 — 전체적인 성격특성 상단, 243+ 패턴 옆 인생태도 요약 */
export function LifePositionTraitOverviewStrip({ report }: { report: EgoOkReport }) {
  const { self, other } = useMemo(() => buildLifePositionOkgramDataSummary(report), [report]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 sm:flex-row sm:items-stretch sm:gap-2">
      <span className="shrink-0 text-[11px] font-medium leading-snug tracking-wide text-slate-100 sm:w-[4.25rem] sm:pt-2 sm:text-xs">
        인생태도
      </span>
      <div className={`${TRAIT_OVERVIEW_METRIC_FRAME} flex min-h-[2.5rem] flex-col justify-center gap-1`}>
        <p className="flex items-baseline justify-between gap-2 text-xs leading-snug sm:text-[13px]">
          <LifePositionPoleCompoundLabel axis="self" positive={self.positive} />
          <span className="shrink-0 font-semibold tabular-nums text-slate-300">
            <span className="font-normal text-slate-500">(강도) </span>
            {self.gapDisplay}
          </span>
        </p>
        <p className="flex items-baseline justify-between gap-2 text-xs leading-snug sm:text-[13px]">
          <LifePositionPoleCompoundLabel axis="other" positive={other.positive} />
          <span className="shrink-0 font-semibold tabular-nums text-slate-300">
            <span className="font-normal text-slate-500">(강도) </span>
            {other.gapDisplay}
          </span>
        </p>
      </div>
    </div>
  );
}
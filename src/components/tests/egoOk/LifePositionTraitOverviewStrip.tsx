'use client';

import { useMemo } from 'react';
import { LifePositionPoleCompoundLabel } from '@/components/tests/egoOk/LifePositionPoleLabelText';
import { buildLifePositionOkgramDataSummary } from '@/lib/egoOkLifePositionAnalysis';
import type { EgoOkReport } from '@/lib/egoOkScoring';

/** 종합 해석 — 전체적인 성격특성 상단, 243+ 패턴 옆 인생태도 요약 */
export function LifePositionTraitOverviewStrip({ report }: { report: EgoOkReport }) {
  const { self, other } = useMemo(() => buildLifePositionOkgramDataSummary(report), [report]);

  return (
    <div className="flex min-h-[3.25rem] w-full min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 sm:min-h-[3.5rem] sm:gap-x-3">
      <span className="shrink-0 text-[11px] font-medium leading-snug tracking-wide text-slate-100 sm:text-xs">
        인생태도
      </span>
      <span className="inline-flex min-h-[2.125rem] min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-white/10 px-2.5 py-1 ring-1 ring-white/15 sm:gap-x-2.5">
        <span className="inline-flex items-baseline gap-1 text-xs sm:text-[13px]">
          <LifePositionPoleCompoundLabel axis="self" positive={self.positive} />
          <span className="font-semibold tabular-nums text-slate-300">{self.gapDisplay}</span>
        </span>
        <span className="hidden text-slate-500 sm:inline" aria-hidden>
          ·
        </span>
        <span className="inline-flex items-baseline gap-1 text-xs sm:text-[13px]">
          <LifePositionPoleCompoundLabel axis="other" positive={other.positive} />
          <span className="font-semibold tabular-nums text-slate-300">{other.gapDisplay}</span>
        </span>
      </span>
    </div>
  );
}
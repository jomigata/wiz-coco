'use client';

import type { ReactNode } from 'react';

/** 16.75rem 밝은 카드 — CP 라벨 | 막대 | % 열 (부정성·속마음 공통) */
export const OVERVIEW_BAR_CHART_ROW_CLASS =
  'grid grid-cols-[2.25rem_1fr_2.5rem] items-center gap-x-2 gap-y-2.5';

/** 겉·속 차이 막대 길이 = 표시 차이 % × 배율 (우측 숫자는 실제 %) */
export const INNER_MIND_GAP_BAR_VISUAL_SCALE = 2;

type OverviewBarPlotProps = {
  /** 트랙(0–100)에서 기준선·라벨 가로 위치 */
  refPercentOnTrack: number;
  /** 상단에 표시할 % 숫자(생략 시 refPercentOnTrack과 동일) */
  refLabelPercent?: number;
  children: ReactNode;
};

/** 막대 상단 % 라벨 + 트랙(수직선은 막대 열만, 하단 범례와 분리) */
export function OverviewBarPlot({
  refPercentOnTrack,
  refLabelPercent,
  children,
}: OverviewBarPlotProps) {
  const linePct = Math.min(100, Math.max(0, refPercentOnTrack));
  const labelPct = refLabelPercent ?? linePct;
  return (
    <div>
      <div className={`${OVERVIEW_BAR_CHART_ROW_CLASS} mb-2`}>
        <span aria-hidden />
        <div className="relative h-4">
          <span
            className="pointer-events-none absolute top-0 -translate-x-1/2 text-center text-[10px] font-semibold leading-none text-emerald-800"
            style={{ left: `${linePct}%` }}
          >
            {labelPct}%
          </span>
        </div>
        <span aria-hidden />
      </div>
      <div className="relative">
        <div
          className={`pointer-events-none absolute inset-0 z-10 grid grid-cols-[2.25rem_1fr_2.5rem] gap-x-2`}
          aria-hidden
        >
          <span />
          <div className="relative min-h-full">
            <div
              className="absolute top-0 bottom-0 w-px bg-emerald-600/75"
              style={{ left: `${linePct}%` }}
            />
          </div>
          <span />
        </div>
        <div className={OVERVIEW_BAR_CHART_ROW_CLASS}>{children}</div>
      </div>
    </div>
  );
}
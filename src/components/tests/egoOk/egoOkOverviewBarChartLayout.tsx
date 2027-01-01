'use client';

import type { ReactNode } from 'react';

/** 겉·속마음 등 상단 개요 막대 카드 배경 (인생태도 좌표와 동일) */
export const EGO_OK_OVERVIEW_CHART_SURFACE_BG = '#cfd6e3';

/** 개요 막대 트랙(빈 구간) 배경 */
export const EGO_OK_OVERVIEW_BAR_TRACK_BG = '#e7ebf2';

export const EGO_OK_OVERVIEW_CHART_CARD_SHELL =
  'rounded-2xl border border-slate-400/70 px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm';

/** 16.75rem 밝은 카드 — CP 라벨 | 막대 | % 열 (부정성·속마음 공통) */
export const OVERVIEW_BAR_CHART_ROW_CLASS =
  'grid grid-cols-[2.25rem_1fr_2.5rem] items-center gap-x-2 gap-y-2.5';

/** 속마음 차이% — 부호 열 정렬용 우측 값 칸 */
export const OVERVIEW_BAR_CHART_VALUE_COL_CLASS =
  'grid grid-cols-[2.25rem_1fr_3.35rem] items-center gap-x-2 gap-y-2.5';

/** 겉·속 차이 막대 길이 = 표시 차이 % × 배율 (우측 숫자는 실제 %) */
export const INNER_MIND_GAP_BAR_VISUAL_SCALE = 2;

type OverviewBarPlotProps = {
  /** 트랙(0–100)에서 기준선·라벨 가로 위치 */
  refPercentOnTrack: number;
  /** 상단에 표시할 % 숫자(생략 시 refPercentOnTrack과 동일) */
  refLabelPercent?: number;
  /** 기준 % 라벨 바로 아래·옆 보조 문구 — 예: (권장), (기준) */
  refLabelHint?: string;
  /** 상단 기준 라벨 전체 치환 — 한 줄, 예: (권장%) */
  refLabelText?: string;
  /** 괄호 안 보조 — 앞에 {refLabelPercent}% 와 한 줄, 괄호 글자만 약간 작게 */
  refLabelParenHint?: string;
  /** 기본 `OVERVIEW_BAR_CHART_ROW_CLASS` — 속마음은 `OVERVIEW_BAR_CHART_VALUE_COL_CLASS` */
  rowClassName?: string;
  children: ReactNode;
};

/** 기준선 앵커(w-0 부모의 left) — 수치 % 중심이 선과 일치, (힌트)는 약 2칸(0.5em) 뒤 */
export function RefMarkLabelAtAnchor({
  percent,
  parenHint,
  className = '',
}: {
  percent: number;
  parenHint: string;
  className?: string;
}) {
  /** 수치 중심(앵커) → 오른쪽 끝까지 대략 거리 — tabular 10px 기준 */
  const halfWidthCh = (String(percent).length + 1) * 0.72;
  const gapEm = 0.55;
  return (
    <span className={`relative block w-0 overflow-visible ${className}`} aria-hidden>
      <span className="absolute top-0 left-0 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold leading-none tabular-nums text-emerald-800">
        {percent}%
      </span>
      <span
        className="absolute top-0 left-0 whitespace-nowrap text-[8.5px] font-medium leading-none text-emerald-900/90"
        style={{ transform: `translateX(calc(${halfWidthCh}ch + ${gapEm}em))` }}
      >
        ({parenHint})
      </span>
    </span>
  );
}

/** @deprecated RefMarkLabelAtAnchor — 기준선 부모에 배치 */
export function OverviewBarRefMarkLabel(props: {
  percent: number;
  parenHint: string;
  className?: string;
}) {
  return <RefMarkLabelAtAnchor {...props} />;
}

/** 막대 상단 % 라벨 + 트랙(수직선은 막대 열만, 하단 범례와 분리) */
export function OverviewBarPlot({
  refPercentOnTrack,
  refLabelPercent,
  refLabelHint,
  refLabelText,
  refLabelParenHint,
  rowClassName = OVERVIEW_BAR_CHART_ROW_CLASS,
  children,
}: OverviewBarPlotProps) {
  const linePct = Math.min(100, Math.max(0, refPercentOnTrack));
  const labelPct = refLabelPercent ?? linePct;
  const refGridCols =
    rowClassName === OVERVIEW_BAR_CHART_VALUE_COL_CLASS
      ? 'grid-cols-[2.25rem_1fr_3.35rem]'
      : 'grid-cols-[2.25rem_1fr_2.5rem]';
  return (
    <div>
      <div className={`${rowClassName} mb-2`}>
        <span aria-hidden />
        <div className="relative h-4">
          {refLabelParenHint ? (
            <span
              className="pointer-events-none absolute top-0"
              style={{ left: `${linePct}%` }}
            >
              <RefMarkLabelAtAnchor percent={labelPct} parenHint={refLabelParenHint} />
            </span>
          ) : (
            <span
              className={`pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap text-center text-[10px] font-semibold leading-none text-emerald-800 ${
                refLabelText ? '' : 'flex flex-col items-center'
              }`}
              style={{ left: `${linePct}%` }}
            >
              {refLabelText ? (
                refLabelText
              ) : (
                <>
                  <span>{labelPct}%</span>
                  {refLabelHint ? (
                    <span className="mt-0.5 text-[9px] font-medium text-emerald-900/85">{refLabelHint}</span>
                  ) : null}
                </>
              )}
            </span>
          )}
        </div>
        <span aria-hidden />
      </div>
      <div className="relative">
        <div
          className={`pointer-events-none absolute inset-0 z-10 grid ${refGridCols} gap-x-2`}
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
        <div className={rowClassName}>{children}</div>
      </div>
    </div>
  );
}
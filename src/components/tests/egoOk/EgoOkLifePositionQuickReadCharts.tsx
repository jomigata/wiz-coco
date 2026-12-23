'use client';

import {
  lifePositionBarSegmentFillFromGapPct,
  type LifePositionAxisBand,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

export type LifePositionAxisQuickRead = {
  title: string;
  positiveShort: string;
  negativeShort: string;
  axisGap: number;
  /** 해석·채움용 실제 % (0이면 막대는 1% 강도) */
  axisGapPct: number;
  /** 그래프 표기용 (`0~1%` 포함) */
  axisGapDisplay: string;
  band: LifePositionAxisBand;
  bandLabel: string;
};

const QUADRANT_TYPE_LABELS = [
  { id: 'tl', label: '타인긍정' },
  { id: 'tr', label: '자타긍정' },
  { id: 'bl', label: '자타부정' },
  { id: 'br', label: '자기긍정' },
] as const;

export type LifePositionQuadrantId = (typeof QUADRANT_TYPE_LABELS)[number]['id'];

export function lifePositionActiveQuadrantId(uGap: number, iGap: number): LifePositionQuadrantId {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) return 'tr';
  if (uPos && !iPos) return 'tl';
  if (!uPos && !iPos) return 'bl';
  return 'br';
}

const INTENSITY_FILL_OTHER = '#38bdf8';
const INTENSITY_FILL_SELF = '#f472b6';

/** 좌표 카드 — 강도 막대 (원 옆 세로 2줄 또는 하단 2열) */
export function LifePositionChartTypeIntensityFooter({
  kind: _kind,
  uGap: _uGap,
  iGap: _iGap,
  uAxis,
  iAxis,
  layout = 'beside',
}: {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uAxis: LifePositionAxisQuickRead;
  iAxis: LifePositionAxisQuickRead;
  layout?: 'beside' | 'below';
}) {
  if (layout === 'beside') {
    return (
      <ul className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 sm:gap-3">
        <IntensitySignalRow
          title="자기"
          axis={iAxis}
          polePlus="자기 긍정 I+"
          poleMinus="자기 부정 I−"
          fillColor={INTENSITY_FILL_SELF}
          compact
        />
        <IntensitySignalRow
          title="타인"
          axis={uAxis}
          polePlus="타인 긍정 U+"
          poleMinus="타인 부정 U−"
          fillColor={INTENSITY_FILL_OTHER}
          compact
        />
      </ul>
    );
  }

  return (
    <div className="mt-2.5 space-y-2 border-t border-slate-400/25 pt-2.5">
      <div className="grid grid-cols-2 gap-2">
        <AxisColumnTitle title="타인" />
        <AxisColumnTitle title="자기" />
      </div>
      <ul className="grid grid-cols-2 gap-2">
        <IntensitySignalRow
          axis={uAxis}
          polePlus="타인 긍정 U+"
          poleMinus="타인 부정 U−"
          fillColor={INTENSITY_FILL_OTHER}
        />
        <IntensitySignalRow
          axis={iAxis}
          polePlus="자기 긍정 I+"
          poleMinus="자기 부정 I−"
          fillColor={INTENSITY_FILL_SELF}
        />
      </ul>
    </div>
  );
}

function AxisColumnTitle({ title }: { title: string }) {
  return (
    <p className="rounded-lg bg-slate-100/90 py-1.5 text-center text-sm font-bold text-slate-800 ring-1 ring-slate-300/60">
      {title}
    </p>
  );
}

function IntensitySignalRow({
  title,
  polePlus,
  poleMinus,
  axis,
  fillColor,
  compact = false,
}: {
  title?: string;
  polePlus: string;
  poleMinus: string;
  axis: LifePositionAxisQuickRead;
  fillColor: string;
  compact?: boolean;
}) {
  const positive = axis.axisGap >= 0;
  const valueTone = positive ? 'text-orange-600' : 'text-sky-700';
  const bandOnLight =
    axis.band === 'aligned'
      ? 'text-emerald-700'
      : axis.band === 'mild'
        ? 'text-sky-700'
        : axis.band === 'notice'
          ? 'text-amber-700'
          : 'text-rose-600';

  return (
    <li
      className={`list-none rounded-lg border border-slate-400/35 bg-slate-50/90 ring-1 ring-slate-300/40 ${
        compact ? 'px-2.5 py-2' : 'px-2 py-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        {title ? (
          <p className="shrink-0 text-sm font-bold text-slate-800">{title}</p>
        ) : null}
        <p className={`text-sm font-bold tabular-nums ${valueTone} ${title ? 'ml-auto' : ''}`}>
          {axis.axisGapDisplay}
        </p>
      </div>
      <p
        className={`mt-0.5 leading-snug text-slate-600 ${
          compact ? 'text-sm font-medium sm:text-[15px]' : 'text-[10px]'
        }`}
      >
        {positive ? polePlus : poleMinus} 쪽 · {axis.axisGapDisplay}
      </p>
      <div className={`flex gap-0.5 ${compact ? 'mt-1.5' : 'mt-1.5'}`}>
        {([1, 2, 3, 4] as const).map((step) => {
          const segFill = lifePositionBarSegmentFillFromGapPct(step, axis.axisGapPct);
          return (
            <div
              key={step}
              className={`relative flex-1 overflow-hidden rounded-[3px] bg-slate-200 ${
                compact ? 'h-2.5 sm:h-3' : 'h-2.5'
              }`}
            >
              <div
                className="absolute inset-y-0 left-0"
                style={{
                  width: `${segFill * 100}%`,
                  backgroundColor: fillColor,
                }}
              />
            </div>
          );
        })}
      </div>
      <p
        className={`mt-1 font-medium ${bandOnLight} ${
          compact ? 'text-sm font-semibold sm:text-[15px]' : 'text-[10px]'
        }`}
      >
        {axis.bandLabel}
      </p>
    </li>
  );
}
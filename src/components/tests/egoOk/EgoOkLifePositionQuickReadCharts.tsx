'use client';

import {
  LIFE_POSITION_DOT_FILL,
  lifePositionRadialFillTier,
  type LifePositionAxisBand,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

export type LifePositionAxisQuickRead = {
  title: string;
  positiveShort: string;
  negativeShort: string;
  axisGap: number;
  axisGapPct: number;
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

/** 좌표 카드 하단 — 4유형 + 축별 강도 신호 (밝은 배경) */
export function LifePositionChartTypeIntensityFooter({
  kind,
  uGap,
  iGap,
  uAxis,
  iAxis,
}: {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uAxis: LifePositionAxisQuickRead;
  iAxis: LifePositionAxisQuickRead;
}) {
  const active = lifePositionActiveQuadrantId(uGap, iGap);

  return (
    <div className="mt-2.5 space-y-2 border-t border-slate-400/25 pt-2.5">
      <TypeGrid kind={kind} active={active} />
      <div className="grid grid-cols-2 gap-2">
        <IntensitySignalRow
          label="타인 (NP−CP)"
          polePlus="타인 긍정 NP"
          poleMinus="타인 부정 CP"
          axis={uAxis}
        />
        <IntensitySignalRow
          label="자기 (FC−AC)"
          polePlus="자기 긍정 FC"
          poleMinus="자기 부정 AC"
          axis={iAxis}
        />
      </div>
    </div>
  );
}

function TypeGrid({
  kind,
  active,
}: {
  kind: LifePositionKind;
  active: LifePositionQuadrantId;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {QUADRANT_TYPE_LABELS.map((cell) => {
        const on = cell.id === active;
        return (
          <div
            key={cell.id}
            className={`rounded-lg px-2 py-1.5 text-center text-xs leading-snug ring-1 ${
              on
                ? 'bg-indigo-100 font-bold text-indigo-900 ring-indigo-400/80'
                : 'bg-slate-100/90 font-medium text-slate-500 ring-slate-300/60'
            }`}
          >
            {cell.label}
            {on ? <span className="mt-0.5 block text-[10px] font-semibold text-indigo-700">현재 · {kind}</span> : null}
          </div>
        );
      })}
    </div>
  );
}

function IntensitySignalRow({
  label,
  polePlus,
  poleMinus,
  axis,
}: {
  label: string;
  polePlus: string;
  poleMinus: string;
  axis: LifePositionAxisQuickRead;
}) {
  const tier = lifePositionRadialFillTier(axis.axisGapPct);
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
    <div className="rounded-lg border border-slate-400/35 bg-slate-50/90 px-2 py-2 ring-1 ring-slate-300/40">
      <div className="flex items-center justify-between gap-1">
        <p className="text-[11px] font-semibold text-slate-700">{label}</p>
        <p className={`text-sm font-bold tabular-nums ${valueTone}`}>{axis.axisGapDisplay}</p>
      </div>
      <p className="mt-0.5 text-[10px] leading-snug text-slate-600">
        {positive ? polePlus : poleMinus} 쪽 · {axis.axisGapDisplay}
      </p>
      <div className="mt-1.5 flex gap-0.5">
        {([1, 2, 3, 4] as const).map((step) => {
          const on = step <= tier;
          return (
            <div
              key={step}
              className={`h-2 flex-1 rounded-[3px] ${on ? '' : 'bg-slate-200'}`}
              style={on ? { backgroundColor: LIFE_POSITION_DOT_FILL[axis.band] } : undefined}
            />
          );
        })}
      </div>
      <p className={`mt-1 text-[10px] font-medium ${bandOnLight}`}>{axis.bandLabel}</p>
    </div>
  );
}
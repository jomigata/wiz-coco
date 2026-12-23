'use client';

import {
  LIFE_POSITION_DOT_FILL,
  LIFE_POSITION_GAP_BAND_LABEL,
  lifePositionBandTone,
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

function activeQuadrantId(uGap: number, iGap: number) {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) return 'tr';
  if (uPos && !iPos) return 'tl';
  if (!uPos && !iPos) return 'bl';
  return 'br';
}

function tierBarClass(band: LifePositionAxisBand): string {
  if (band === 'aligned') return 'bg-emerald-500';
  if (band === 'mild') return 'bg-sky-500';
  if (band === 'notice') return 'bg-amber-500';
  return 'bg-rose-500';
}

function BalanceRow({ axis }: { axis: LifePositionAxisQuickRead }) {
  const tier = lifePositionRadialFillTier(axis.axisGapPct);
  const positive = axis.axisGap >= 0;
  const halfFill = (tier / 4) * 50;
  const fillClass = positive ? 'left-1/2 bg-emerald-500/85' : 'right-1/2 bg-sky-600/85';
  const bandTone = lifePositionBandTone(axis.band).split(' ')[0] ?? 'text-slate-700';

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs text-slate-600">
        <span className="font-medium">{axis.negativeShort} −</span>
        <span className="text-sm font-bold text-slate-800">{axis.title}</span>
        <span className="font-medium">+ {axis.positiveShort}</span>
      </div>
      <div className="relative h-5 overflow-hidden rounded-full bg-slate-200/90 ring-1 ring-slate-400/30">
        <div className="absolute inset-y-0 left-[25%] w-px bg-slate-400/35" aria-hidden />
        <div className="absolute inset-y-0 left-[50%] z-[1] w-0.5 bg-slate-500/60" aria-hidden />
        <div className="absolute inset-y-0 left-[75%] w-px bg-slate-400/35" aria-hidden />
        <div
          className={`absolute inset-y-0 rounded-full ${fillClass}`}
          style={{ width: `${halfFill}%` }}
        />
      </div>
      <p className="text-center text-xs leading-snug text-slate-700">
        <span className="font-semibold tabular-nums">{axis.axisGapDisplay}</span>
        <span className="mx-1 text-slate-400">·</span>
        <span className={bandTone}>{axis.bandLabel}</span>
      </p>
    </div>
  );
}

/**
 * 추천① 긍·부정 균형 막대 — 타인·자기가 +/− 어느 쪽으로 몇 단계인지 한눈에
 */
export function EgoOkLifePositionAxisBalanceBars({
  uAxis,
  iAxis,
}: {
  uAxis: LifePositionAxisQuickRead;
  iAxis: LifePositionAxisQuickRead;
}) {
  return (
    <div className="w-[19rem] max-w-full rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 py-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-sm font-bold text-slate-800">추천① 긍·부정 균형 막대</p>
      <p className="mt-0.5 text-center text-[11px] leading-snug text-slate-600">
        가운데가 균형 · 한쪽으로 길수록 그 방향 긍·부정이 강함 (4단계)
      </p>
      <div className="mt-2.5 space-y-3">
        <BalanceRow axis={uAxis} />
        <BalanceRow axis={iAxis} />
      </div>
    </div>
  );
}

function SignalStepRow({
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
  const signColor = positive ? 'text-orange-400' : 'text-sky-400';
  const bandTone = lifePositionBandTone(axis.band).split(' ')[0] ?? 'text-slate-200';

  return (
    <div className="rounded-lg border border-white/10 bg-black/20 px-2.5 py-2 ring-1 ring-white/[0.06]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-200">{label}</p>
        <p className={`text-sm font-bold tabular-nums ${signColor}`}>{axis.axisGapDisplay}</p>
      </div>
      <p className="mt-0.5 text-[10px] text-slate-500">
        {positive ? polePlus : poleMinus} 쪽 · {axis.axisGapDisplay}
      </p>
      <div className="mt-2 flex items-center gap-1">
        {([1, 2, 3, 4] as const).map((step) => {
          const on = step <= tier;
          return (
            <div
              key={step}
              className={`h-2.5 flex-1 rounded-sm transition-colors ${
                on ? tierBarClass(axis.band) : 'bg-white/10'
              }`}
              style={on ? { backgroundColor: LIFE_POSITION_DOT_FILL[axis.band] } : undefined}
              title={LIFE_POSITION_GAP_BAND_LABEL[axis.band]}
            />
          );
        })}
      </div>
      <p className={`mt-1.5 text-[11px] font-medium ${bandTone}`}>{axis.bandLabel}</p>
    </div>
  );
}

/**
 * 추천② 유형·강도 신호등 — 4가지 인생태도 중 어디에 해당하는지 + 축별 4단 신호
 */
export function EgoOkLifePositionTypeSignalPanel({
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
  const active = activeQuadrantId(uGap, iGap);

  return (
    <div className="space-y-2">
      <p className="text-[11px] leading-snug text-slate-400">
        추천② <span className="font-semibold text-slate-300">유형·강도 신호등</span> — 지금 판정이 4유형
        중 어디인지, 타인·자기가 몇 단계인지 표시합니다.
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {QUADRANT_TYPE_LABELS.map((cell) => {
          const on = cell.id === active;
          return (
            <div
              key={cell.id}
              className={`rounded-lg px-2 py-2 text-center text-xs leading-snug ring-1 ${
                on
                  ? 'bg-indigo-500/25 font-bold text-indigo-100 ring-indigo-300/40'
                  : 'bg-black/20 font-medium text-slate-500 ring-white/10'
              }`}
            >
              {cell.label}
              {on ? (
                <span className="mt-0.5 block text-[10px] font-normal text-indigo-200/90">현재 · {kind}</span>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="grid gap-1.5 sm:grid-cols-2">
        <SignalStepRow
          label="타인 (NP−CP)"
          polePlus="타인 긍정 NP"
          poleMinus="타인 부정 CP"
          axis={uAxis}
        />
        <SignalStepRow
          label="자기 (FC−AC)"
          polePlus="자기 긍정 FC"
          poleMinus="자기 부정 AC"
          axis={iAxis}
        />
      </div>
    </div>
  );
}
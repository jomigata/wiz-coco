'use client';

import {
  LIFE_POSITION_BAR_TIER_FLEX_WEIGHT,
  lifePositionBarSegmentFillFromGapPct,
} from '@/lib/egoOkLifePositionAnalysis';
import { LIFE_POSITION_INTENSITY_BAR_TRACK_BG } from '@/lib/egoOkLifePositionChartColors';

const INNER_MIND_BAR_MINUS_FILL = '#0ea5e9';
const INNER_MIND_BAR_PLUS_FILL = '#f97316';

const STEPS = [1, 2, 3, 4] as const;

const TRACK_CLASS =
  'relative h-3 min-w-0 overflow-hidden rounded-[2px] ring-1 ring-slate-500/20';

function InactiveGapBarHalf() {
  return (
    <div className="flex min-w-0 flex-1">
      <div
        className={`${TRACK_CLASS} min-w-0 flex-1 rounded-[2px]`}
        style={{ backgroundColor: LIFE_POSITION_INTENSITY_BAR_TRACK_BG }}
      />
    </div>
  );
}

function ActiveGapBarHalf({
  side,
  gapPct,
}: {
  side: 'left' | 'right';
  gapPct: number;
}) {
  const fillColor = side === 'right' ? INNER_MIND_BAR_PLUS_FILL : INNER_MIND_BAR_MINUS_FILL;

  return (
    <div
      className={`flex min-w-0 flex-1 gap-0.5 ${side === 'left' ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {STEPS.map((step, tierIndex) => {
        const segFill = lifePositionBarSegmentFillFromGapPct(step, gapPct);
        return (
          <div
            key={step}
            className={TRACK_CLASS}
            style={{
              flex: `${LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[tierIndex]} 1 0%`,
              backgroundColor: LIFE_POSITION_INTENSITY_BAR_TRACK_BG,
            }}
          >
            {segFill > 0 ? (
              <div
                data-ego-ok-print-keep-color
                className={`absolute inset-y-0 ${side === 'left' ? 'right-0' : 'left-0'}`}
                style={{
                  width: `${segFill * 100}%`,
                  backgroundColor: fillColor,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function GapBarHalf({
  side,
  okMinusEgo,
  gapPct,
}: {
  side: 'left' | 'right';
  okMinusEgo: number;
  gapPct: number;
}) {
  const active =
    side === 'right' ? okMinusEgo > 0 : okMinusEgo < 0;
  if (!active) {
    return <InactiveGapBarHalf />;
  }
  return <ActiveGapBarHalf side={side} gapPct={gapPct} />;
}

/** 인생태도 강도 막대와 동일 4단 폭·채움 — 중앙 0%, −는 좌(파랑), +는 우(주황) */
export function InnerMindBidirectionalGapBar({
  okMinusEgo,
  gapPct,
}: {
  okMinusEgo: number;
  gapPct: number;
}) {
  return (
    <div className="flex w-full min-w-0 items-stretch">
      <GapBarHalf side="left" okMinusEgo={okMinusEgo} gapPct={gapPct} />
      <GapBarHalf side="right" okMinusEgo={okMinusEgo} gapPct={gapPct} />
    </div>
  );
}
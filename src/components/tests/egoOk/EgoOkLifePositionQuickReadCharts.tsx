'use client';

import type { ReactNode } from 'react';
import {
  EGO_OK_OVERVIEW_BAR_TRACK_BG,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  LIFE_POSITION_BAR_TIER_FLEX_WEIGHT,
  LIFE_POSITION_GAP_PCT_RULES,
  lifePositionBarSegmentFillFromGapPct,
  type LifePositionAxisBand,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';
import {
  LIFE_POSITION_BAND_CAPTION_CLASS,
  LIFE_POSITION_CHART_OTHER_FILL,
  LIFE_POSITION_CHART_SELF_FILL,
  LIFE_POSITION_GAP_TIER_LABEL_TEXT,
  LIFE_POSITION_GAP_TIER_TRACK_BG,
} from '@/lib/egoOkLifePositionChartColors';
import {
  LifePositionPoleCompoundLabel,
  lifePositionAxisPositiveFromPolePlus,
} from '@/components/tests/egoOk/LifePositionPoleLabelText';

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

const INTENSITY_FILL_OTHER = LIFE_POSITION_CHART_OTHER_FILL;
const INTENSITY_FILL_SELF = LIFE_POSITION_CHART_SELF_FILL;


const INTENSITY_BAR_SEGMENT_HEIGHT = 'h-2.5 sm:h-3';

const LP_INTENSITY_ROW_SHELL =
  'list-none rounded-lg border border-slate-500/25 bg-[#e7ebf2]/35 ring-1 ring-slate-500/20';

const intensityBarTrackClass = (heightClass: string) =>
  `relative overflow-hidden rounded-[3px] ring-1 ring-slate-500/25 ${heightClass}`;

function LifePositionIntensityBarRow({
  segments,
  className = '',
}: {
  segments: ReactNode[];
  className?: string;
}) {
  return (
    <div className={`flex w-full gap-0.5 ${className}`}>
      {segments.map((segment, index) => (
        <div
          key={index}
          className="min-w-0"
          style={{ flex: `${LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[index]} 1 0%` }}
        >
          {segment}
        </div>
      ))}
    </div>
  );
}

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
        <IntensityBarTierReference compact />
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

/** 강도 막대와 동일 4단계 폭 — 색 채움 없이 %·라벨만 표시 */
function IntensityBarTierReference({ compact = false }: { compact?: boolean }) {
  return (
    <li
      className={`${LP_INTENSITY_ROW_SHELL} ${compact ? 'px-2.5 py-2' : 'px-2 py-2'}`}
    >
      <p className="text-sm font-bold text-slate-700">긍정·부정 차이 (%)</p>
      <LifePositionIntensityBarRow
        className="mt-1.5"
        segments={LIFE_POSITION_GAP_PCT_RULES.map((rule, tierIndex) => (
          <div key={rule.band} className="flex flex-col gap-0.5">
            <div
              className={`flex items-center justify-center overflow-hidden px-0.5 ${intensityBarTrackClass(INTENSITY_BAR_SEGMENT_HEIGHT)}`}
              style={{ backgroundColor: LIFE_POSITION_GAP_TIER_TRACK_BG[tierIndex] }}
            >
              <span
                className="text-center text-[8px] font-bold leading-tight sm:text-[10px]"
                style={{
                  color: LIFE_POSITION_GAP_TIER_LABEL_TEXT,
                  textShadow: '0 0 1px rgba(255,255,255,0.85)',
                }}
              >
                {rule.rangeLabel}
              </span>
            </div>
            <p
              className="text-center text-[10px] font-bold leading-tight [word-break:keep-all] sm:text-[11px]"
              style={{ color: LIFE_POSITION_GAP_TIER_LABEL_TEXT }}
            >
              {rule.shortCaption}
            </p>
          </div>
        ))}
      />
    </li>
  );
}

function AxisColumnTitle({ title }: { title: string }) {
  return (
    <p
      className="rounded-lg py-1.5 text-center text-sm font-bold text-slate-800 ring-1 ring-slate-500/25"
      style={{ backgroundColor: EGO_OK_OVERVIEW_BAR_TRACK_BG }}
    >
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
  const valueClass = positive ? 'text-green-700' : 'text-red-700';
  const poleAxis = lifePositionAxisPositiveFromPolePlus(polePlus, positive);

  return (
    <li
      className={`${LP_INTENSITY_ROW_SHELL} ${compact ? 'px-2.5 py-2' : 'px-2 py-2'}`}
    >
      <div className="flex items-center justify-between gap-2">
        {title ? (
          <p className="shrink-0 text-sm font-bold text-slate-800">{title}</p>
        ) : null}
        <p className={`text-sm font-bold tabular-nums ${valueClass} ${title ? 'ml-auto' : ''}`}>
          {axis.axisGapDisplay}
        </p>
      </div>
      <p
        className={`mt-0.5 leading-snug ${
          compact ? 'text-sm font-medium sm:text-[15px]' : 'text-[10px]'
        }`}
      >
        <span className="font-bold">
          <LifePositionPoleCompoundLabel
            axis={poleAxis.axis}
            positive={poleAxis.positive}
            onLight
          />
        </span>
        <span className={valueClass}> · {axis.axisGapDisplay}</span>
      </p>
      <LifePositionIntensityBarRow
        className={compact ? 'mt-1.5' : 'mt-1.5'}
        segments={([1, 2, 3, 4] as const).map((step) => {
          const segFill = lifePositionBarSegmentFillFromGapPct(step, axis.axisGapPct);
          const tierIndex = step - 1;
          return (
            <div
              key={step}
              className={intensityBarTrackClass(compact ? INTENSITY_BAR_SEGMENT_HEIGHT : 'h-2.5')}
              style={{ backgroundColor: LIFE_POSITION_GAP_TIER_TRACK_BG[tierIndex] }}
            >
              <div
                className="absolute inset-y-0 left-0"
                style={{
                  width: `${segFill * 100}%`,
                  backgroundColor: fillColor,
                  opacity: 0.92,
                }}
              />
            </div>
          );
        })}
      />
      <p
        className={`mt-1 font-semibold ${LIFE_POSITION_BAND_CAPTION_CLASS} ${
          compact ? 'text-sm sm:text-[15px]' : 'text-[10px]'
        }`}
      >
        {axis.bandLabel}
      </p>
    </li>
  );
}
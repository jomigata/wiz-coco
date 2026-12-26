'use client';

import { useId, type SVGProps } from 'react';
import {
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import { EgoOkMouseFollowMagnifier } from '@/components/tests/egoOk/egoOkChartMouseMagnifier';
import {
  LifePositionChartTypeIntensityFooter,
  lifePositionActiveQuadrantId,
  type LifePositionAxisQuickRead,
  type LifePositionQuadrantId,
} from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import {
  formatLifePositionAxisGapPctParen,
  lifePositionAxisGapLabelPlacementFromGaps,
  lifePositionRadialFillOuterRadius,
  lifePositionRadialTierTickRadii,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';
import {
  LIFE_POSITION_CHART_OTHER_FILL,
  LIFE_POSITION_CHART_SELF_FILL,
  LIFE_POSITION_GAP_TIER_LABEL_TEXT,
  LIFE_POSITION_GAP_TIER_TRACK_BG,
  LIFE_POSITION_POLE_LABEL_NEGATIVE,
  LIFE_POSITION_POLE_LABEL_POSITIVE,
} from '@/lib/egoOkLifePositionChartColors';

const CX = 50;
const CY = 50;
const R_OUTER = 48;
const R_INNER = 12.5;
const R_FILL_SPAN = R_OUTER - R_INNER;

const OTHER_FILL = LIFE_POSITION_CHART_OTHER_FILL;
const SELF_FILL = LIFE_POSITION_CHART_SELF_FILL;

/** 원 테두리와 바깥 라벨 사이 최소 간격 */
const OUTER_LABEL_GAP = 2;

const OUTER_POLE_POSITIVE = LIFE_POSITION_POLE_LABEL_POSITIVE;
const OUTER_POLE_NEGATIVE = LIFE_POSITION_POLE_LABEL_NEGATIVE;

/** 칠하기 구간 4등분의 중앙 반경 — 강도 tier와 무관 */
const WEDGE_LABEL_R = R_INNER + R_FILL_SPAN / 2;
/** 라벨과 (%) 사이 방사 간격 — 약 2글자 분 */
const WEDGE_PCT_R_OFFSET = 5.1;
const WEDGE_LABEL_FONT = 4;
const WEDGE_PCT_FONT = 3.9;
const WEDGE_PCT_FILL = '#4b5563';

/** 원형 강도 눈금 — 구간 경계 차이 % */
const RADIAL_AXIS_PCT_TICKS = [5, 10, 18, 100] as const;
const RADIAL_PCT_LABEL_FONT = 2.55;
const RADIAL_PCT_LABEL_PAD = 1.05;
/** 100% 눈금 — 원 둘레 안쪽 */
const RADIAL_PCT_100_INSET = 3.2;

const HUB_GRADIENT_INNER = LIFE_POSITION_GAP_TIER_TRACK_BG[0];
const HUB_GRADIENT_OUTER = LIFE_POSITION_GAP_TIER_TRACK_BG[1];

const QUADRANTS = [
  {
    key: 'tl',
    label: '타인긍정',
    base: { start: 90, end: 180 },
    /** 상단: 화면 왼쪽 자기 · 오른쪽 타인 */
    self: { start: 90, end: 135 },
    other: { start: 135, end: 180 },
  },
  {
    key: 'tr',
    label: '자타긍정',
    base: { start: 0, end: 90 },
    self: { start: 45, end: 90 },
    other: { start: 0, end: 45 },
  },
  {
    key: 'bl',
    label: '자타부정',
    base: { start: 180, end: 270 },
    other: { start: 225, end: 270 },
    self: { start: 180, end: 225 },
  },
  {
    key: 'br',
    label: '자기긍정',
    base: { start: 270, end: 360 },
    other: { start: 270, end: 315 },
    self: { start: 315, end: 360 },
  },
] as const;

/** 막대 범례와 동일 4단 회색 — 원형 강도 배경 */
function RadialIntensityTierRings() {
  const tierEnds = lifePositionRadialTierTickRadii(R_INNER, R_OUTER);
  const tierStarts = [R_INNER, tierEnds[0], tierEnds[1], tierEnds[2]];
  return (
    <g>
      {tierStarts.map((rIn, index) => {
        const rOut = tierEnds[index]!;
        return (
          <path
            key={index}
            d={pieSectorPath(rOut, 0, 360, rIn)}
            fill={LIFE_POSITION_GAP_TIER_TRACK_BG[index]}
          />
        );
      })}
    </g>
  );
}

function polarXY(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
}

/**
 * 부채꼴 — 바깥 끝이 원 둘레와 겹치도록 CCW 원호(sweep=0).
 * (sweep=1이면 호가 원 안쪽으로 휘어 오목하게 보임)
 */
function pieSectorPath(rOuter: number, startDeg: number, endDeg: number, rInner = 0): string {
  if (rOuter <= 0) return '';
  let span = endDeg - startDeg;
  if (span <= 0) span += 360;
  const large = span > 180 ? 1 : 0;
  const sweepOut = 0;
  const sweepIn = 1;
  const sOut = polarXY(rOuter, startDeg);
  const eOut = polarXY(rOuter, endDeg);
  if (rInner <= 0.25) {
    return `M ${CX} ${CY} L ${sOut.x} ${sOut.y} A ${rOuter} ${rOuter} 0 ${large} ${sweepOut} ${eOut.x} ${eOut.y} Z`;
  }
  const sIn = polarXY(rInner, endDeg);
  const eIn = polarXY(rInner, startDeg);
  return [
    `M ${sOut.x} ${sOut.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} ${sweepOut} ${eOut.x} ${eOut.y}`,
    `L ${sIn.x} ${sIn.y}`,
    `A ${rInner} ${rInner} 0 ${large} ${sweepIn} ${eIn.x} ${eIn.y}`,
    'Z',
  ].join(' ');
}

const LIFE_POSITION_CIRCLE_WRAP_CLASS =
  'relative mx-auto aspect-square w-full max-w-[min(100%,27rem)] shrink-0 px-1 pt-1 sm:mx-0 sm:w-[min(62%,23rem)] sm:max-w-[25rem] md:max-w-[27rem]';

type LifePositionQuadrantChartProps = {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uGapPct: number;
  iGapPct: number;
  uGapDisplay: string;
  iGapDisplay: string;
  uAxis: LifePositionAxisQuickRead;
  iAxis: LifePositionAxisQuickRead;
};

function LifePositionQuadrantCirclePlot({
  kind,
  uGap,
  iGap,
  uGapPct,
  iGapPct,
  wrapperClassName,
}: LifePositionQuadrantChartProps & { wrapperClassName?: string }) {
  const clipId = useId().replace(/:/g, '');
  const otherArcId = useId().replace(/:/g, '');
  const selfArcId = useId().replace(/:/g, '');
  const otherPctArcId = useId().replace(/:/g, '');
  const selfPctArcId = useId().replace(/:/g, '');
  const hubGradId = useId().replace(/:/g, '');
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const otherROuter = lifePositionRadialFillOuterRadius(uGapPct, R_INNER, R_OUTER);
  const selfROuter = lifePositionRadialFillOuterRadius(iGapPct, R_INNER, R_OUTER);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const otherPositive = uGapPct === 0 || uGap >= 0;
  const selfPositive = iGapPct === 0 || iGap >= 0;
  const otherPoleLabel = formatInnerPoleLabel('other', otherPositive);
  const selfPoleLabel = formatInnerPoleLabel('self', selfPositive);

  return (
    <div className={wrapperClassName ?? LIFE_POSITION_CIRCLE_WRAP_CLASS}>
        <svg
          viewBox="-11 -7 122 117"
          className="h-full w-full"
          role="img"
          aria-label={`인생태도 ${kind}`}
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx={CX} cy={CY} r={R_OUTER} />
            </clipPath>
            <radialGradient id={hubGradId} cx="50%" cy="42%" r="72%">
              <stop offset="0%" stopColor={HUB_GRADIENT_INNER} />
              <stop offset="100%" stopColor={HUB_GRADIENT_OUTER} />
            </radialGradient>
          </defs>
          <circle
            cx={CX}
            cy={CY}
            r={R_OUTER}
            fill={LIFE_POSITION_GAP_TIER_TRACK_BG[0]}
            stroke="#94a3b8"
            strokeWidth="0.75"
          />
          <g clipPath={`url(#${clipId})`}>
            <RadialIntensityTierRings />
            <g>
              {otherROuter > R_INNER ? (
                <path
                  d={pieSectorPath(
                    otherROuter,
                    activeQuad.other.start,
                    activeQuad.other.end,
                    R_INNER,
                  )}
                  fill={OTHER_FILL}
                  fillOpacity={0.96}
                />
              ) : null}
              {selfROuter > R_INNER ? (
                <path
                  d={pieSectorPath(
                    selfROuter,
                    activeQuad.self.start,
                    activeQuad.self.end,
                    R_INNER,
                  )}
                  fill={SELF_FILL}
                  fillOpacity={0.96}
                />
              ) : null}
            </g>
            {QUADRANTS.filter((q) => q.key !== active).map((q) => {
              const edge = polarXY(R_OUTER, q.base.start);
              return (
                <line
                  key={q.key}
                  x1={CX}
                  y1={CY}
                  x2={edge.x}
                  y2={edge.y}
                  stroke="#cbd5e1"
                  strokeWidth="0.35"
                  strokeOpacity="0.85"
                />
              );
            })}
          </g>
          <line x1={CX} y1="7" x2={CX} y2="93" stroke="#64748b" strokeWidth="0.55" />
          <line x1="7" y1={CY} x2="93" y2={CY} stroke="#64748b" strokeWidth="0.55" />
          <AxisScaleTicks uGap={uGap} iGap={iGap} />
          <AxisGapPctScaleLabels uGap={uGap} iGap={iGap} />
          {otherROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={otherArcId}
              pctPathId={otherPctArcId}
              startDeg={activeQuad.other.start}
              endDeg={activeQuad.other.end}
              gapPct={uGapPct}
              fill={lifePositionPoleLabelFill(otherPositive)}
            >
              {otherPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          {selfROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={selfArcId}
              pctPathId={selfPctArcId}
              startDeg={activeQuad.self.start}
              endDeg={activeQuad.self.end}
              gapPct={iGapPct}
              fill={lifePositionPoleLabelFill(selfPositive)}
            >
              {selfPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          <LifePositionHubCenter
            hubGradId={hubGradId}
            selfLabel={selfPoleLabel}
            otherLabel={otherPoleLabel}
            selfLabelFill={lifePositionPoleLabelFill(selfPositive)}
            otherLabelFill={lifePositionPoleLabelFill(otherPositive)}
          />
          <CircleEdgePoleLabels />
        </svg>
    </div>
  );
}

const LIFE_POSITION_CIRCLE_BLOCKS_FLEX =
  'flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-3 md:gap-4';

function LifePositionCircleWithBesideBlocks({
  className = '',
  ...props
}: LifePositionQuadrantChartProps & { className?: string }) {
  const { kind, uGap, iGap, uAxis, iAxis } = props;
  return (
    <div className={`${LIFE_POSITION_CIRCLE_BLOCKS_FLEX} ${className}`.trim()}>
      <LifePositionQuadrantCirclePlot {...props} wrapperClassName={LIFE_POSITION_CIRCLE_WRAP_CLASS} />
      <LifePositionChartTypeIntensityFooter
        layout="beside"
        kind={kind}
        uGap={uGap}
        iGap={iGap}
        uAxis={uAxis}
        iAxis={iAxis}
      />
    </div>
  );
}

/** 원형 XY + 유형·강도 통합 */
export default function EgoOkLifePositionQuadrantChart(props: LifePositionQuadrantChartProps) {
  return (
    <div
      className={`w-full max-w-full ${EGO_OK_OVERVIEW_CHART_CARD_SHELL} pb-3`}
      style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
    >
      <p className="text-center text-base font-bold leading-snug text-slate-800 sm:text-lg">인생태도 좌표</p>
      <EgoOkMouseFollowMagnifier
        className="mt-2 w-full min-w-0"
        title="인생태도 좌표 — 마우스를 움직이면 돋보기로 확대됩니다"
        magnified={<LifePositionCircleWithBesideBlocks {...props} className="h-full min-h-0" />}
      >
        <LifePositionCircleWithBesideBlocks {...props} className="h-full min-h-0" />
      </EgoOkMouseFollowMagnifier>
    </div>
  );
}

function lifePositionPoleLabelFill(positive: boolean): string {
  return positive ? OUTER_POLE_POSITIVE : OUTER_POLE_NEGATIVE;
}

/** 검사 결과 극 — `자기긍정`·`타인부정` 등 (긍정=파랑, 부정=빨강) */
function formatInnerPoleLabel(axis: 'other' | 'self', positive: boolean): string {
  if (axis === 'other') return positive ? '타인긍정' : '타인부정';
  return positive ? '자기긍정' : '자기부정';
}

/** 상단 반원: 역방향(sweep=1). 하단 반원: flip으로 좌→우 읽기 */
function circleArcPathForLabel(
  r: number,
  startDeg: number,
  endDeg: number,
  flip = false,
): string {
  let span = endDeg - startDeg;
  if (span <= 0) span += 360;
  const large = span > 180 ? 1 : 0;
  if (flip) {
    const s = polarXY(r, startDeg);
    const e = polarXY(r, endDeg);
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
  }
  const s = polarXY(r, endDeg);
  const e = polarXY(r, startDeg);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

function wedgeArcLabelFlip(startDeg: number, endDeg: number, r: number): boolean {
  const mid = (startDeg + endDeg) / 2;
  return polarXY(r, mid).y > CY;
}

function wedgeMidDeg(startDeg: number, endDeg: number): number {
  return (startDeg + endDeg) / 2;
}

/** 화면 기준: 중심선 아래(y>CY)면 %를 글자 아래, 위면 글자 위 */
function wedgePctRadius(labelR: number, midDeg: number): number {
  const midY = polarXY(labelR, midDeg).y;
  const wantPctBelow = midY > CY;
  const sin = Math.sin((midDeg * Math.PI) / 180);
  const offset = WEDGE_PCT_R_OFFSET;
  if (Math.abs(sin) < 0.12) {
    return labelR + offset;
  }
  if (wantPctBelow) {
    return sin > 0 ? labelR - offset : labelR + offset;
  }
  return sin > 0 ? labelR + offset : labelR - offset;
}

function WedgeArcPoleLabel({
  pathId,
  pctPathId,
  startDeg,
  endDeg,
  gapPct,
  fill,
  children,
}: {
  pathId: string;
  pctPathId: string;
  startDeg: number;
  endDeg: number;
  gapPct: number;
  fill: string;
  children: string;
}) {
  const flip = wedgeArcLabelFlip(startDeg, endDeg, WEDGE_LABEL_R);
  const labelR = WEDGE_LABEL_R;
  const pctR = wedgePctRadius(labelR, wedgeMidDeg(startDeg, endDeg));
  const labelD = circleArcPathForLabel(labelR, startDeg, endDeg, flip);
  const pctD = circleArcPathForLabel(pctR, startDeg, endDeg, flip);
  const pctText = formatLifePositionAxisGapPctParen(gapPct);
  return (
    <g>
      <path id={pathId} d={labelD} fill="none" />
      <path id={pctPathId} d={pctD} fill="none" />
      <text fill={fill} fontSize={WEDGE_LABEL_FONT} fontWeight="800">
        <textPath
          href={`#${pathId}`}
          startOffset="50%"
          textAnchor="middle"
          paintOrder="stroke"
          stroke="#ffffff"
          strokeWidth="0.65"
        >
          {children}
        </textPath>
      </text>
      <text fill={WEDGE_PCT_FILL} fontSize={WEDGE_PCT_FONT} fontWeight="700">
        <textPath
          href={`#${pctPathId}`}
          startOffset="50%"
          textAnchor="middle"
          paintOrder="stroke"
          stroke="#ffffff"
          strokeWidth="0.55"
        >
          {pctText}
        </textPath>
      </text>
    </g>
  );
}

function LifePositionHubCenter({
  hubGradId,
  selfLabel,
  otherLabel,
  selfLabelFill,
  otherLabelFill,
}: {
  hubGradId: string;
  selfLabel: string;
  otherLabel: string;
  selfLabelFill: string;
  otherLabelFill: string;
}) {
  const lineFont = 4.05;
  const lineStep = lineFont * 1.12;
  return (
    <>
      <circle cx={CX} cy={CY} r={R_INNER} fill={`url(#${hubGradId})`} stroke="#94a3b8" strokeWidth="0.48" />
      <circle
        cx={CX}
        cy={CY}
        r={R_INNER - 0.85}
        fill={LIFE_POSITION_GAP_TIER_TRACK_BG[0]}
        fillOpacity="0.95"
        stroke="none"
      />
      <text
        x={CX}
        y={CY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={lineFont}
        fontWeight="800"
        paintOrder="stroke"
        stroke="#ffffff"
        strokeWidth="0.45"
      >
        <tspan x={CX} dy={-lineStep / 2} fill={selfLabelFill}>
          {selfLabel}
        </tspan>
        <tspan x={CX} dy={lineStep} fill={otherLabelFill}>
          {otherLabel}
        </tspan>
      </text>
    </>
  );
}

function OuterPoleText({
  children,
  fill,
  ...rest
}: SVGProps<SVGTextElement> & { fill: string }) {
  return (
    <text
      fill={fill}
      fontWeight="800"
      paintOrder="stroke"
      stroke="#ffffff"
      strokeWidth="0.5"
      {...rest}
    >
      {children}
    </text>
  );
}

function CircleEdgePoleLabels() {
  const fontSize = 3.35;
  const lineDy = fontSize * 1.12;
  const topInnerBaseline = CY - R_OUTER - OUTER_LABEL_GAP;
  const bottomInnerBaseline = CY + R_OUTER + OUTER_LABEL_GAP + lineDy;
  const leftX = CX - R_OUTER - OUTER_LABEL_GAP;
  const rightX = CX + R_OUTER + OUTER_LABEL_GAP;
  return (
    <>
      <OuterPoleText fill={OUTER_POLE_POSITIVE} fontSize={fontSize} textAnchor="middle">
        <tspan x={CX} y={topInnerBaseline - lineDy}>
          타인
        </tspan>
        <tspan x={CX} y={topInnerBaseline}>
          긍정
        </tspan>
      </OuterPoleText>
      <OuterPoleText fill={OUTER_POLE_NEGATIVE} fontSize={fontSize} textAnchor="middle">
        <tspan x={CX} y={bottomInnerBaseline}>
          타인
        </tspan>
        <tspan x={CX} y={bottomInnerBaseline + lineDy}>
          부정
        </tspan>
      </OuterPoleText>
      <OuterPoleText fill={OUTER_POLE_NEGATIVE} fontSize={fontSize} textAnchor="end">
        <tspan x={leftX} y={CY - lineDy / 2}>
          자기
        </tspan>
        <tspan x={leftX} y={CY + lineDy / 2}>
          부정
        </tspan>
      </OuterPoleText>
      <OuterPoleText fill={OUTER_POLE_POSITIVE} fontSize={fontSize} textAnchor="start">
        <tspan x={rightX} y={CY - lineDy / 2}>
          자기
        </tspan>
        <tspan x={rightX} y={CY + lineDy / 2}>
          긍정
        </tspan>
      </OuterPoleText>
    </>
  );
}

function radialGapPctLabelRadius(pct: number): number {
  if (pct === 100) return R_OUTER - RADIAL_PCT_100_INSET;
  return lifePositionRadialFillOuterRadius(pct, R_INNER, R_OUTER);
}

function labelRadiusInIntensityBand(pct: number): number | null {
  const r = radialGapPctLabelRadius(pct);
  if (r < R_INNER) return null;
  return r;
}

/** x·y축 — 막대·원과 동일 스케일의 5·10·18·100% (활성 사분면 강도 링 축에만) */
function AxisGapPctScaleLabels({ uGap, iGap }: { uGap: number; iGap: number }) {
  const { ySide, xSide, yAlongNorth, xAlongEast } =
    lifePositionAxisGapLabelPlacementFromGaps(uGap, iGap);
  const yLabelX =
    ySide === 'left' ? CX - RADIAL_PCT_LABEL_PAD : CX + RADIAL_PCT_LABEL_PAD;
  const yTextAnchor = ySide === 'left' ? 'end' : 'start';
  const xLabelY =
    xSide === 'bottom' ? CY + RADIAL_PCT_LABEL_PAD : CY - RADIAL_PCT_LABEL_PAD;
  const xDominantBaseline = xSide === 'bottom' ? 'hanging' : 'auto';

  return (
    <g
      fontSize={RADIAL_PCT_LABEL_FONT}
      fontWeight="600"
      fill={LIFE_POSITION_GAP_TIER_LABEL_TEXT}
    >
      {RADIAL_AXIS_PCT_TICKS.map((pct) => {
        const r = labelRadiusInIntensityBand(pct);
        if (r == null) return null;
        const label = `${pct}%`;
        const yTickY = yAlongNorth ? CY - r : CY + r;
        const xTickX = xAlongEast ? CX + r : CX - r;
        return (
          <g key={pct}>
            <text
              x={yLabelX}
              y={yTickY}
              textAnchor={yTextAnchor}
              dominantBaseline="middle"
              paintOrder="stroke"
              stroke="#ffffff"
              strokeWidth="0.35"
            >
              {label}
            </text>
            <text
              x={xTickX}
              y={xLabelY}
              textAnchor="middle"
              dominantBaseline={xDominantBaseline}
              paintOrder="stroke"
              stroke="#ffffff"
              strokeWidth="0.35"
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** 강도 4단 링이 보이는 활성 사분면 축 구간에만 눈금 */
function AxisScaleTicks({ uGap, iGap }: { uGap: number; iGap: number }) {
  const { yAlongNorth, xAlongEast } = lifePositionAxisGapLabelPlacementFromGaps(uGap, iGap);
  const len = 1.8;
  const dists = lifePositionRadialTierTickRadii(R_INNER, R_OUTER);
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const d of dists) {
    if (d < R_INNER) continue;
    if (yAlongNorth) {
      lines.push({ x1: CX - len, y1: CY - d, x2: CX + len, y2: CY - d });
    } else {
      lines.push({ x1: CX - len, y1: CY + d, x2: CX + len, y2: CY + d });
    }
    if (xAlongEast) {
      lines.push({ x1: CX + d, y1: CY - len, x2: CX + d, y2: CY + len });
    } else {
      lines.push({ x1: CX - d, y1: CY - len, x2: CX - d, y2: CY + len });
    }
  }
  return (
    <g stroke="#94a3b8" strokeWidth="0.4">
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
      ))}
    </g>
  );
}
'use client';

import { useId, type SVGProps } from 'react';
import {
  LifePositionChartTypeIntensityFooter,
  lifePositionActiveQuadrantId,
  type LifePositionAxisQuickRead,
} from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import { lifePositionRadialFillTier } from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

const CX = 50;
const CY = 50;
const R_OUTER = 48;
const R_INNER = 12.5;
const R_FILL_SPAN = R_OUTER - R_INNER;

const OTHER_FILL = '#38bdf8';
const SELF_FILL = '#f472b6';
const OTHER_LABEL_FILL = '#0369a1';
const SELF_LABEL_FILL = '#be185d';

/** 원 테두리와 바깥 라벨 사이 최소 간격 */
const OUTER_LABEL_GAP = 2;

const OUTER_POLE_POSITIVE = '#15803d';
const OUTER_POLE_NEGATIVE = '#b91c1c';

/** 칠하기 구간 4등분의 중앙 반경 — 강도 tier와 무관 */
const WEDGE_LABEL_R = R_INNER + R_FILL_SPAN / 2;

const QUADRANTS = [
  {
    key: 'tl',
    label: '타인긍정',
    base: { start: 90, end: 180 },
    other: { start: 90, end: 135 },
    self: { start: 135, end: 180 },
  },
  {
    key: 'tr',
    label: '자타긍정',
    base: { start: 0, end: 90 },
    other: { start: 45, end: 90 },
    self: { start: 0, end: 45 },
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

/** 원형 XY + 유형·강도 통합 */
export default function EgoOkLifePositionQuadrantChart({
  kind,
  uGap,
  iGap,
  uGapPct,
  iGapPct,
  uGapDisplay: _uGapDisplay,
  iGapDisplay: _iGapDisplay,
  uAxis,
  iAxis,
}: {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uGapPct: number;
  iGapPct: number;
  uGapDisplay: string;
  iGapDisplay: string;
  uAxis: LifePositionAxisQuickRead;
  iAxis: LifePositionAxisQuickRead;
}) {
  const clipId = useId().replace(/:/g, '');
  const otherArcId = useId().replace(/:/g, '');
  const selfArcId = useId().replace(/:/g, '');
  const hubGradId = useId().replace(/:/g, '');
  const kindGradId = useId().replace(/:/g, '');
  const hubDepthId = useId().replace(/:/g, '');
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const otherTier = lifePositionRadialFillTier(uGapPct);
  const selfTier = lifePositionRadialFillTier(iGapPct);
  const otherROuter = tierFillOuterRadius(otherTier);
  const selfROuter = tierFillOuterRadius(selfTier);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const otherPoleLabel = formatInnerPoleLabel('other', uGap >= 0);
  const selfPoleLabel = formatInnerPoleLabel('self', iGap >= 0);

  return (
    <div className="w-full max-w-full rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-base font-bold leading-snug text-slate-800 sm:text-lg">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-xs leading-snug text-slate-600 sm:text-sm">
        유형·강도 — 가로 자기 · 세로 타인 (4단계 %)
      </p>
      <div className="relative mx-auto mt-2 aspect-square w-full max-w-[min(100%,26rem)] px-3 pt-2 sm:max-w-[28rem]">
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
            <radialGradient id={hubGradId} cx="38%" cy="32%" r="68%" fx="32%" fy="28%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#f8fafc" />
              <stop offset="88%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </radialGradient>
            <linearGradient id={kindGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <filter id={hubDepthId} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0.45" stdDeviation="0.35" floodColor="#0f172a" floodOpacity="0.28" />
            </filter>
          </defs>
          <circle cx={CX} cy={CY} r={R_OUTER} fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.75" />
          <g clipPath={`url(#${clipId})`}>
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
                  fillOpacity={0.95}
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
                  fillOpacity={0.95}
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
          <AxisScaleTicks />
          {otherROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={otherArcId}
              startDeg={activeQuad.other.start}
              endDeg={activeQuad.other.end}
              fill={OTHER_LABEL_FILL}
            >
              {otherPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          {selfROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={selfArcId}
              startDeg={activeQuad.self.start}
              endDeg={activeQuad.self.end}
              fill={SELF_LABEL_FILL}
            >
              {selfPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          <circle
            cx={CX}
            cy={CY}
            r={R_INNER}
            fill={`url(#${hubGradId})`}
            stroke="#64748b"
            strokeWidth="0.65"
          />
          <circle cx={CX} cy={CY} r={R_INNER - 1.2} fill="none" stroke="#ffffff" strokeWidth="0.35" strokeOpacity="0.85" />
          <g filter={`url(#${hubDepthId})`}>
            <text
              x={CX}
              y={CY - 2.8}
              textAnchor="middle"
              fill="#64748b"
              fontSize="3.35"
              fontWeight="600"
              letterSpacing="0.12em"
            >
              유형
            </text>
            <text
              x={CX}
              y={CY + 4.8}
              textAnchor="middle"
              fill={`url(#${kindGradId})`}
              fontSize="4.35"
              fontWeight="800"
            >
              {kind}
            </text>
          </g>
          <text
            x={CX}
            y={CY - 2.8}
            textAnchor="middle"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.22"
            fontSize="3.35"
            fontWeight="600"
            letterSpacing="0.12em"
            paintOrder="stroke"
          >
            유형
          </text>
          <text
            x={CX}
            y={CY + 4.8}
            textAnchor="middle"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.28"
            fontSize="4.35"
            fontWeight="800"
            paintOrder="stroke"
          >
            {kind}
          </text>
          <CircleEdgePoleLabels />
        </svg>
      </div>
      <LifePositionChartTypeIntensityFooter
        kind={kind}
        uGap={uGap}
        iGap={iGap}
        uAxis={uAxis}
        iAxis={iAxis}
      />
    </div>
  );
}

function formatInnerPoleLabel(axis: 'other' | 'self', positive: boolean): string {
  if (axis === 'other') return positive ? '타인 긍정' : '타인 부정';
  return positive ? '자기 긍정' : '자기 부정';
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

function tierFillOuterRadius(tier: 1 | 2 | 3 | 4): number {
  return R_INNER + (R_FILL_SPAN * tier) / 4;
}

function WedgeArcPoleLabel({
  pathId,
  startDeg,
  endDeg,
  fill,
  children,
}: {
  pathId: string;
  startDeg: number;
  endDeg: number;
  fill: string;
  children: string;
}) {
  const flip = wedgeArcLabelFlip(startDeg, endDeg, WEDGE_LABEL_R);
  const d = circleArcPathForLabel(WEDGE_LABEL_R, startDeg, endDeg, flip);
  return (
    <g>
      <path id={pathId} d={d} fill="none" />
      <text fill={fill} fontSize="4" fontWeight="800">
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
    </g>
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

function AxisScaleTicks() {
  const len = 1.8;
  const dists = [1, 2, 3, 4].map((k) => R_INNER + (R_FILL_SPAN * k) / 4);
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const d of dists) {
    lines.push({ x1: CX - len, y1: CY - d, x2: CX + len, y2: CY - d });
    lines.push({ x1: CX - len, y1: CY + d, x2: CX + len, y2: CY + d });
    lines.push({ x1: CX - d, y1: CY - len, x2: CX - d, y2: CY + len });
    lines.push({ x1: CX + d, y1: CY - len, x2: CX + d, y2: CY + len });
  }
  return (
    <g stroke="#94a3b8" strokeWidth="0.4">
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
      ))}
    </g>
  );
}
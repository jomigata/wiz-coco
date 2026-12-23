'use client';

import { useId } from 'react';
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

const POLE_LABEL_POSITIVE = '#15803d';
const POLE_LABEL_NEGATIVE = '#dc2626';

const OTHER_FILL = '#38bdf8';
const SELF_FILL = '#f472b6';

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
  uGapDisplay,
  iGapDisplay,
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
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const otherTier = lifePositionRadialFillTier(uGapPct);
  const selfTier = lifePositionRadialFillTier(iGapPct);
  const otherROuter = tierFillOuterRadius(otherTier);
  const selfROuter = tierFillOuterRadius(selfTier);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const otherPoleLabel = spacedInnerPoleLabel('other', uGap >= 0);
  const selfPoleLabel = spacedInnerPoleLabel('self', iGap >= 0);
  const otherLabelFill = uGap >= 0 ? POLE_LABEL_POSITIVE : POLE_LABEL_NEGATIVE;
  const selfLabelFill = iGap >= 0 ? POLE_LABEL_POSITIVE : POLE_LABEL_NEGATIVE;

  return (
    <div className="w-full max-w-full rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-base font-bold leading-snug text-slate-800 sm:text-lg">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-xs leading-snug text-slate-600 sm:text-sm">
        유형·강도 — 가로 자기 · 세로 타인 (4단계 %)
      </p>
      <div className="relative mx-auto mt-2 aspect-square w-full max-w-[min(100%,26rem)] px-3 pt-2 sm:max-w-[28rem]">
        <svg
          viewBox="-12 -8 124 116"
          className="h-full w-full"
          role="img"
          aria-label={`인생태도 ${kind}`}
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx={CX} cy={CY} r={R_OUTER} />
            </clipPath>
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
              tier={otherTier}
              startDeg={activeQuad.other.start}
              endDeg={activeQuad.other.end}
              fill={otherLabelFill}
            >
              {otherPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          {selfROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={selfArcId}
              tier={selfTier}
              startDeg={activeQuad.self.start}
              endDeg={activeQuad.self.end}
              fill={selfLabelFill}
            >
              {selfPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          <circle cx={CX} cy={CY} r={R_INNER} fill="#f8fafc" fillOpacity="0.95" stroke="#64748b" strokeWidth="0.5" />
          <text x={CX} y={CY - 2.5} textAnchor="middle" fill="#334155" fontSize="4" fontWeight="700">
            유형
          </text>
          <text x={CX} y={CY + 4.5} textAnchor="middle" fill="#0f172a" fontSize="4.2" fontWeight="800">
            {kind}
          </text>
          <CircleEdgePoleLabels />
        </svg>
      </div>
      <div className="mt-1.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 sm:text-sm">
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: OTHER_FILL }} />
          타인 강도
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: SELF_FILL }} />
          자기 강도
        </span>
        <span className="text-slate-500">
          {uGapDisplay} · {iGapDisplay}
        </span>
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

function spacedInnerPoleLabel(axis: 'other' | 'self', positive: boolean): string {
  const subject = axis === 'other' ? '타인' : '자기';
  return `${subject} ${positive ? '긍정' : '부정'}`;
}

/** 동심 원호 — upper: 역방향(sweep=1), lower 반구: 정방향(sweep=0)으로 180° 읽기 맞춤 */
function circleArcPathForLabel(
  r: number,
  startDeg: number,
  endDeg: number,
  lowerHemisphere: boolean,
): string {
  let span = endDeg - startDeg;
  if (span <= 0) span += 360;
  const large = span > 180 ? 1 : 0;
  if (lowerHemisphere) {
    const s = polarXY(r, startDeg);
    const e = polarXY(r, endDeg);
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
  }
  const s = polarXY(r, endDeg);
  const e = polarXY(r, startDeg);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

function wedgeArcMidDeg(startDeg: number, endDeg: number): number {
  let span = endDeg - startDeg;
  if (span <= 0) span += 360;
  return startDeg + span / 2;
}

function isLowerHemisphereDeg(deg: number): boolean {
  const a = ((deg % 360) + 360) % 360;
  return a > 180 && a < 360;
}

/** 현재 강도 tier 링의 반경 중앙 */
function wedgeLabelRadius(tier: 1 | 2 | 3 | 4): number {
  return R_INNER + (R_FILL_SPAN * (tier - 0.5)) / 4;
}

function tierFillOuterRadius(tier: 1 | 2 | 3 | 4): number {
  return R_INNER + (R_FILL_SPAN * tier) / 4;
}

function WedgeArcPoleLabel({
  pathId,
  tier,
  startDeg,
  endDeg,
  fill,
  children,
}: {
  pathId: string;
  tier: 1 | 2 | 3 | 4;
  startDeg: number;
  endDeg: number;
  fill: string;
  children: string;
}) {
  const r = wedgeLabelRadius(tier);
  const lower = isLowerHemisphereDeg(wedgeArcMidDeg(startDeg, endDeg));
  const d = circleArcPathForLabel(r, startDeg, endDeg, lower);
  return (
    <g>
      <path id={pathId} d={d} fill="none" />
      <text fill={fill} fontSize="3.85" fontWeight="800">
        <textPath
          href={`#${pathId}`}
          startOffset="50%"
          textAnchor="middle"
          paintOrder="stroke"
          stroke="#ffffff"
          strokeWidth="0.55"
        >
          {children}
        </textPath>
      </text>
    </g>
  );
}

function CircleEdgePoleLabels() {
  const fontSize = '3.55';
  const fill = '#334155';
  const topY = CY - R_OUTER - 1.1;
  const bottomY = CY + R_OUTER + 1.1;
  const leftX = CX - R_OUTER;
  const rightX = CX + R_OUTER;
  return (
    <>
      <text
        x={CX}
        y={topY}
        textAnchor="middle"
        dominantBaseline="auto"
        fill={fill}
        fontSize={fontSize}
        fontWeight="700"
      >
        타인긍정
      </text>
      <text
        x={CX}
        y={bottomY}
        textAnchor="middle"
        dominantBaseline="auto"
        fill={fill}
        fontSize={fontSize}
        fontWeight="700"
        transform={`rotate(180 ${CX} ${bottomY})`}
      >
        타인부정
      </text>
      <text
        x={leftX}
        y={CY}
        textAnchor="end"
        dominantBaseline="middle"
        fill={fill}
        fontSize={fontSize}
        fontWeight="700"
      >
        자기부정
      </text>
      <text
        x={rightX}
        y={CY}
        textAnchor="start"
        dominantBaseline="middle"
        fill={fill}
        fontSize={fontSize}
        fontWeight="700"
      >
        자기긍정
      </text>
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
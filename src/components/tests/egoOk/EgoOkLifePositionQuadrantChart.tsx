'use client';

import { useId, type SVGProps } from 'react';
import {
  LifePositionChartTypeIntensityFooter,
  lifePositionActiveQuadrantId,
  type LifePositionAxisQuickRead,
} from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import {
  formatLifePositionAxisGapPctParen,
  lifePositionRadialFillTier,
} from '@/lib/egoOkLifePositionAnalysis';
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
/** 라벨과 (%) 사이 방사 간격 — 약 2글자 분 */
const WEDGE_PCT_R_OFFSET = 5.1;
const WEDGE_LABEL_FONT = 4;
const WEDGE_PCT_FONT = 3.9;
const WEDGE_PCT_FILL = '#4b5563';
const WEDGE_PCT_LINE_DY = '1.22em';

const HUB_KIND_STYLE: Record<
  LifePositionKind,
  { gradInner: string; gradMid: string; gradOuter: string; ring: string; kindFill: string; captionFill: string }
> = {
  타인긍정: {
    gradInner: '#f0f9ff',
    gradMid: '#bae6fd',
    gradOuter: '#38bdf8',
    ring: '#0284c7',
    kindFill: '#0c4a6e',
    captionFill: '#0369a1',
  },
  자타긍정: {
    gradInner: '#ecfdf5',
    gradMid: '#a7f3d0',
    gradOuter: '#34d399',
    ring: '#059669',
    kindFill: '#064e3b',
    captionFill: '#047857',
  },
  타인부정: {
    gradInner: '#fef2f2',
    gradMid: '#fecaca',
    gradOuter: '#f87171',
    ring: '#dc2626',
    kindFill: '#7f1d1d',
    captionFill: '#b91c1c',
  },
  자타부정: {
    gradInner: '#fff1f2',
    gradMid: '#fecdd3',
    gradOuter: '#fb7185',
    ring: '#e11d48',
    kindFill: '#881337',
    captionFill: '#be123c',
  },
  자기긍정: {
    gradInner: '#fdf2f8',
    gradMid: '#fbcfe8',
    gradOuter: '#f472b6',
    ring: '#db2777',
    kindFill: '#831843',
    captionFill: '#be185d',
  },
  자기부정: {
    gradInner: '#f5f3ff',
    gradMid: '#ddd6fe',
    gradOuter: '#a78bfa',
    ring: '#7c3aed',
    kindFill: '#4c1d95',
    captionFill: '#6d28d9',
  },
  자타평평형: {
    gradInner: '#f8fafc',
    gradMid: '#e2e8f0',
    gradOuter: '#94a3b8',
    ring: '#475569',
    kindFill: '#0f172a',
    captionFill: '#475569',
  },
};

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
  const otherPctArcId = useId().replace(/:/g, '');
  const selfPctArcId = useId().replace(/:/g, '');
  const hubGradId = useId().replace(/:/g, '');
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const otherTier = lifePositionRadialFillTier(uGapPct);
  const selfTier = lifePositionRadialFillTier(iGapPct);
  const otherROuter = tierFillOuterRadius(otherTier);
  const selfROuter = tierFillOuterRadius(selfTier);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const otherPoleLabel = formatInnerPoleLabel('other', uGap >= 0);
  const selfPoleLabel = formatInnerPoleLabel('self', iGap >= 0);
  const hubStyle = HUB_KIND_STYLE[kind];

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
            <radialGradient id={hubGradId} cx="38%" cy="34%" r="68%" fx="32%" fy="28%">
              <stop offset="0%" stopColor={hubStyle.gradInner} />
              <stop offset="52%" stopColor={hubStyle.gradMid} />
              <stop offset="100%" stopColor={hubStyle.gradOuter} />
            </radialGradient>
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
              pctPathId={otherPctArcId}
              kind={kind}
              startDeg={activeQuad.other.start}
              endDeg={activeQuad.other.end}
              gapPct={uGapPct}
              fill={OTHER_LABEL_FILL}
            >
              {otherPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          {selfROuter > R_INNER ? (
            <WedgeArcPoleLabel
              pathId={selfArcId}
              pctPathId={selfPctArcId}
              kind={kind}
              startDeg={activeQuad.self.start}
              endDeg={activeQuad.self.end}
              gapPct={iGapPct}
              fill={SELF_LABEL_FILL}
            >
              {selfPoleLabel}
            </WedgeArcPoleLabel>
          ) : null}
          <LifePositionHubCenter hubGradId={hubGradId} kind={kind} style={hubStyle} />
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

/** 타인긍정·자타긍정 — 라벨 다음 줄에 (%) */
function kindUsesStackedPctLabel(kind: LifePositionKind): boolean {
  return kind === '타인긍정' || kind === '자타긍정';
}

/** 자기긍정·자타부정은 (%)를 항상 라벨 아래(안쪽 원호)에 둠 */
function wedgePctBelowLabel(kind: LifePositionKind, lowerHemisphere: boolean): boolean {
  if (kindUsesStackedPctLabel(kind)) return false;
  if (kind === '자기긍정' || kind === '자타부정') return true;
  return lowerHemisphere;
}

function tierFillOuterRadius(tier: 1 | 2 | 3 | 4): number {
  return R_INNER + (R_FILL_SPAN * tier) / 4;
}

function WedgeArcPoleLabel({
  pathId,
  pctPathId,
  kind,
  startDeg,
  endDeg,
  gapPct,
  fill,
  children,
}: {
  pathId: string;
  pctPathId: string;
  kind: LifePositionKind;
  startDeg: number;
  endDeg: number;
  gapPct: number;
  fill: string;
  children: string;
}) {
  const flip = wedgeArcLabelFlip(startDeg, endDeg, WEDGE_LABEL_R);
  const stackedPct = kindUsesStackedPctLabel(kind);
  const pctBelow = wedgePctBelowLabel(kind, flip);
  const labelD = circleArcPathForLabel(WEDGE_LABEL_R, startDeg, endDeg, flip);
  const pctR = pctBelow ? WEDGE_LABEL_R - WEDGE_PCT_R_OFFSET : WEDGE_LABEL_R + WEDGE_PCT_R_OFFSET;
  const pctD = circleArcPathForLabel(pctR, startDeg, endDeg, flip);
  const pctText = formatLifePositionAxisGapPctParen(gapPct);
  if (stackedPct) {
    return (
      <g>
        <path id={pathId} d={labelD} fill="none" />
        <text fill={fill} fontSize={WEDGE_LABEL_FONT} fontWeight="800">
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            <tspan paintOrder="stroke" stroke="#ffffff" strokeWidth="0.65">
              {children}
            </tspan>
            <tspan
              dy={WEDGE_PCT_LINE_DY}
              fill={WEDGE_PCT_FILL}
              fontSize={WEDGE_PCT_FONT}
              fontWeight="700"
              paintOrder="stroke"
              stroke="#ffffff"
              strokeWidth="0.55"
            >
              {pctText}
            </tspan>
          </textPath>
        </text>
      </g>
    );
  }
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
  kind,
  style,
}: {
  hubGradId: string;
  kind: LifePositionKind;
  style: (typeof HUB_KIND_STYLE)[LifePositionKind];
}) {
  const kindLen = kind.length;
  const kindFont = kindLen >= 5 ? 3.75 : kindLen >= 4 ? 4 : 4.3;
  return (
    <>
      <circle
        cx={CX}
        cy={CY}
        r={R_INNER + 0.2}
        fill="none"
        stroke={style.ring}
        strokeOpacity="0.45"
        strokeWidth="0.45"
      />
      <circle
        cx={CX}
        cy={CY}
        r={R_INNER}
        fill={`url(#${hubGradId})`}
        stroke={style.ring}
        strokeWidth="0.62"
      />
      <circle
        cx={CX}
        cy={CY}
        r={R_INNER - 1.05}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.9"
        strokeWidth="0.34"
      />
      <line
        x1={CX - 4.6}
        y1={CY + 0.12}
        x2={CX + 4.6}
        y2={CY + 0.12}
        stroke={style.ring}
        strokeOpacity="0.28"
        strokeWidth="0.3"
      />
      <text
        x={CX}
        y={CY - 2.85}
        textAnchor="middle"
        fill={style.captionFill}
        fontSize="3.05"
        fontWeight="700"
        letterSpacing="0.18em"
      >
        유형
      </text>
      <text
        x={CX}
        y={CY + 5.05}
        textAnchor="middle"
        fill={style.kindFill}
        fontSize={kindFont}
        fontWeight="800"
        paintOrder="stroke"
        stroke="#ffffff"
        strokeWidth="0.45"
      >
        {kind}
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
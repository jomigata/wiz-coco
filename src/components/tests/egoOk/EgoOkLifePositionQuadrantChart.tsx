'use client';

import { useId } from 'react';
import {
  LifePositionChartTypeIntensityFooter,
  lifePositionActiveQuadrantId,
  type LifePositionAxisQuickRead,
} from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import {
  LIFE_POSITION_DOT_FILL,
  lifePositionQuadrantDot,
  lifePositionRadialFillTier,
  lifePositionRadialRadius,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

const CX = 50;
const CY = 50;
const R_OUTER = 48;

const OTHER_FILL = '#818cf8';
const SELF_FILL = '#2dd4bf';
const OTHER_BG = '#e0e7ff';
const SELF_BG = '#ccfbf1';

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

/** 1/4·1/8 원 부채꼴 — 바깥 테두리는 원 둘레(R_OUTER)까지 꽉 참 */
function pieSectorPath(r: number, startDeg: number, endDeg: number): string {
  if (r <= 0) return '';
  const s = polarXY(r, startDeg);
  const e = polarXY(r, endDeg);
  const span = endDeg - startDeg;
  const large = span > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y} Z`;
}

/** 강도 색 — 끝단이 바깥(볼록)으로 나가도록 중앙 각도 방향으로 캡 */
function intensityWedgePath(r: number, startDeg: number, endDeg: number): string {
  if (r <= 0) return '';
  if (r >= R_OUTER - 0.25) return pieSectorPath(R_OUTER, startDeg, endDeg);
  const mid = (startDeg + endDeg) / 2;
  const p1 = polarXY(r, startDeg);
  const p2 = polarXY(r, endDeg);
  const cap = polarXY(Math.min(R_OUTER, r * 1.06), mid);
  return `M ${CX} ${CY} L ${p1.x} ${p1.y} Q ${cap.x} ${cap.y} ${p2.x} ${p2.y} Z`;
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
  const uid = useId().replace(/:/g, '');
  const clipId = `life-pos-${uid}`;
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const dot = lifePositionQuadrantDot(uGap, iGap, uGapPct, iGapPct, {
    cx: CX,
    cy: CY,
    axisMax: R_OUTER,
  });
  const dotFill = LIFE_POSITION_DOT_FILL[dot.band];
  const otherR = lifePositionRadialRadius(lifePositionRadialFillTier(uGapPct), R_OUTER);
  const selfR = lifePositionRadialRadius(lifePositionRadialFillTier(iGapPct), R_OUTER);

  return (
    <div className="w-full max-w-full rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-base font-bold leading-snug text-slate-800 sm:text-lg">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-xs leading-snug text-slate-600 sm:text-sm">
        유형·강도 — 가로 자기 · 세로 타인 (4단계 %)
      </p>
      <div className="relative mx-auto mt-2 aspect-square w-full max-w-[min(100%,26rem)] sm:max-w-[28rem]">
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`인생태도 ${kind}`}>
          <defs>
            <clipPath id={clipId}>
              <circle cx={CX} cy={CY} r={R_OUTER} />
            </clipPath>
            <clipPath id={`${clipId}-quad`}>
              <path d={pieSectorPath(R_OUTER, activeQuad.base.start, activeQuad.base.end)} />
            </clipPath>
          </defs>
          <circle cx={CX} cy={CY} r={R_OUTER} fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.75" />
          <g clipPath={`url(#${clipId})`}>
            <g clipPath={`url(#${clipId}-quad)`}>
              <path
                d={pieSectorPath(R_OUTER, activeQuad.base.start, activeQuad.base.end)}
                fill="#d8dee8"
              />
              <path
                d={pieSectorPath(R_OUTER, activeQuad.other.start, activeQuad.other.end)}
                fill={OTHER_BG}
              />
              <path
                d={pieSectorPath(R_OUTER, activeQuad.self.start, activeQuad.self.end)}
                fill={SELF_BG}
              />
              {otherR > 0 ? (
                <path
                  d={intensityWedgePath(otherR, activeQuad.other.start, activeQuad.other.end)}
                  fill={OTHER_FILL}
                  fillOpacity={0.92}
                />
              ) : null}
              {selfR > 0 ? (
                <path
                  d={intensityWedgePath(selfR, activeQuad.self.start, activeQuad.self.end)}
                  fill={SELF_FILL}
                  fillOpacity={0.92}
                />
              ) : null}
            </g>
            <path
              d={pieSectorPath(R_OUTER, activeQuad.base.start, activeQuad.base.end)}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="0.35"
              strokeOpacity="0.6"
            />
          </g>
          <line x1={CX} y1="2" x2={CX} y2="98" stroke="#64748b" strokeWidth="0.55" />
          <line x1="2" y1={CY} x2="98" y2={CY} stroke="#64748b" strokeWidth="0.55" />
          <AxisScaleTicks />
          <text x={CX} y="7" textAnchor="middle" fill="#334155" fontSize="5.2" fontWeight="700">
            타인 +
          </text>
          <text x={CX} y="98" textAnchor="middle" fill="#334155" fontSize="5.2" fontWeight="700">
            타인 −
          </text>
          <text x="3" y={CY + 1.5} textAnchor="start" fill="#334155" fontSize="5" fontWeight="700">
            자기 −
          </text>
          <text x="97" y={CY + 1.5} textAnchor="end" fill="#334155" fontSize="5" fontWeight="700">
            자기 +
          </text>
          {QUADRANTS.map((q) => {
            const mid = (q.base.start + q.base.end) / 2;
            const p = polarXY(30, mid);
            const isActive = q.key === active;
            return (
              <text
                key={q.key}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isActive ? '#1e1b4b' : '#94a3b8'}
                fontSize={isActive ? '5.4' : '4.6'}
                fontWeight={isActive ? 800 : 600}
              >
                {q.label}
              </text>
            );
          })}
          <circle cx={CX} cy={CY} r="12.5" fill="#cbd5e1" fillOpacity="0.95" stroke="#64748b" strokeWidth="0.5" />
          <text x={CX} y={CY - 2.5} textAnchor="middle" fill="#334155" fontSize="4" fontWeight="700">
            유형
          </text>
          <text x={CX} y={CY + 4.5} textAnchor="middle" fill="#0f172a" fontSize="4.2" fontWeight="800">
            {kind}
          </text>
          <circle cx={dot.x} cy={dot.y} r="4" fill={dotFill} stroke="#fff" strokeWidth="1" />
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

function AxisScaleTicks() {
  const len = 1.8;
  const dists = [12, 24, 36, R_OUTER];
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
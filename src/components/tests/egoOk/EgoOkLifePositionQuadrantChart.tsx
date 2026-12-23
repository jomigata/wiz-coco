'use client';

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

function sectorPath(r: number, startDeg: number, endDeg: number) {
  if (r <= 0) return '';
  const s = polarXY(r, startDeg);
  const e = polarXY(r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y} Z`;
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
  const dot = lifePositionQuadrantDot(uGap, iGap, uGapPct, iGapPct, {
    cx: CX,
    cy: CY,
    axisMax: R_OUTER,
  });
  const dotFill = LIFE_POSITION_DOT_FILL[dot.band];
  const active = lifePositionActiveQuadrantId(uGap, iGap);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;
  const otherR = lifePositionRadialRadius(lifePositionRadialFillTier(uGapPct));
  const selfR = lifePositionRadialRadius(lifePositionRadialFillTier(iGapPct));

  return (
    <div className="w-[19rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-base font-bold leading-snug text-slate-800">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-xs leading-snug text-slate-600">
        유형·강도 — 가로 자기 · 세로 타인 (4단계 %)
      </p>
      <div className="relative mx-auto mt-2 aspect-square w-full max-w-[17rem]">
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`인생태도 ${kind}`}>
          <defs>
            <clipPath id="life-pos-circle-clip">
              <circle cx={CX} cy={CY} r={R_OUTER} />
            </clipPath>
          </defs>
          <circle cx={CX} cy={CY} r={R_OUTER} fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.7" />
          <g clipPath="url(#life-pos-circle-clip)">
            {QUADRANTS.map((q) => {
              const isActive = q.key === active;
              return (
                <path
                  key={q.key}
                  d={sectorPath(R_OUTER, q.base.start, q.base.end)}
                  fill={isActive ? '#dce3ef' : '#f1f5f9'}
                  fillOpacity={isActive ? 1 : 0.85}
                />
              );
            })}
            <path
              d={sectorPath(R_OUTER, activeQuad.base.start, activeQuad.base.end)}
              fill="none"
              stroke="#6366f1"
              strokeWidth="0.9"
              strokeOpacity="0.45"
            />
            <path
              d={sectorPath(otherR, activeQuad.other.start, activeQuad.other.end)}
              fill={OTHER_FILL}
              fillOpacity={0.82}
            />
            <path
              d={sectorPath(selfR, activeQuad.self.start, activeQuad.self.end)}
              fill={SELF_FILL}
              fillOpacity={0.82}
            />
          </g>
          <line x1={CX} y1="2" x2={CX} y2="98" stroke="#64748b" strokeWidth="0.55" />
          <line x1="2" y1={CY} x2="98" y2={CY} stroke="#64748b" strokeWidth="0.55" />
          <AxisScaleTicks />
          <text x={CX} y="8" textAnchor="middle" fill="#475569" fontSize="4.4" fontWeight="600">
            타인 +
          </text>
          <text x={CX} y="97" textAnchor="middle" fill="#475569" fontSize="4.4" fontWeight="600">
            타인 −
          </text>
          <text x="4" y={CY + 1.2} textAnchor="start" fill="#475569" fontSize="4.2" fontWeight="600">
            자기 −
          </text>
          <text x="96" y={CY + 1.2} textAnchor="end" fill="#475569" fontSize="4.2" fontWeight="600">
            자기 +
          </text>
          {QUADRANTS.map((q) => {
            const mid = (q.base.start + q.base.end) / 2;
            const p = polarXY(32, mid);
            const isActive = q.key === active;
            return (
              <text
                key={q.key}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isActive ? '#312e81' : '#94a3b8'}
                fontSize={isActive ? '4.2' : '3.6'}
                fontWeight={isActive ? 700 : 600}
              >
                {q.label}
              </text>
            );
          })}
          <circle cx={CX} cy={CY} r="11" fill="#cbd5e1" fillOpacity="0.95" stroke="#64748b" strokeWidth="0.45" />
          <text x={CX} y={CY - 2} textAnchor="middle" fill="#334155" fontSize="3.2" fontWeight="700">
            유형
          </text>
          <text x={CX} y={CY + 3.5} textAnchor="middle" fill="#0f172a" fontSize="3.4" fontWeight="700">
            {kind}
          </text>
          <circle cx={dot.x} cy={dot.y} r="3.6" fill={dotFill} stroke="#fff" strokeWidth="0.9" />
        </svg>
      </div>
      <div className="mt-1 flex justify-center gap-3 text-[11px] font-medium text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: OTHER_FILL }} />
          타인 강도
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SELF_FILL }} />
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
  const len = 1.6;
  const dists = [12, 24, 36, R_OUTER];
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const d of dists) {
    lines.push({ x1: CX - len, y1: CY - d, x2: CX + len, y2: CY - d });
    lines.push({ x1: CX - len, y1: CY + d, x2: CX + len, y2: CY + d });
    lines.push({ x1: CX - d, y1: CY - len, x2: CX - d, y2: CY + len });
    lines.push({ x1: CX + d, y1: CY - len, x2: CX + d, y2: CY + len });
  }
  return (
    <g stroke="#94a3b8" strokeWidth="0.35">
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
      ))}
    </g>
  );
}
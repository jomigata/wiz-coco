'use client';

import {
  lifePositionAxisBandRadialSpan,
  lifePositionQuadrantPlot,
} from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

const CX = 50;
const CY = 50;
const R_OUTER = 48;

const OTHER_FILL = '#6366f1';
const SELF_FILL = '#14b8a6';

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

type QuadKey = (typeof QUADRANTS)[number]['key'];

function polarXY(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY - r * Math.sin(rad) };
}

function annulusSectorPath(rInner: number, rOuter: number, startDeg: number, endDeg: number) {
  if (rOuter <= 0 || rOuter <= rInner) return '';
  if (rInner <= 0.01) {
    const s = polarXY(rOuter, startDeg);
    const e = polarXY(rOuter, endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${CX} ${CY} L ${s.x} ${s.y} A ${rOuter} ${rOuter} 0 ${large} 1 ${e.x} ${e.y} Z`;
  }
  const o1 = polarXY(rOuter, startDeg);
  const o2 = polarXY(rOuter, endDeg);
  const i1 = polarXY(rInner, endDeg);
  const i2 = polarXY(rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${o1.x} ${o1.y} A ${rOuter} ${rOuter} 0 ${large} 1 ${o2.x} ${o2.y} L ${i1.x} ${i1.y} A ${rInner} ${rInner} 0 ${large} 0 ${i2.x} ${i2.y} Z`;
}

function activeQuadrant(uGap: number, iGap: number): QuadKey {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) return 'tr';
  if (uPos && !iPos) return 'tl';
  if (!uPos && !iPos) return 'bl';
  return 'br';
}

/** 원형 XY — 가로 자기(FC−AC), 세로 타인(NP−CP) */
export default function EgoOkLifePositionQuadrantChart({
  kind,
  uGap,
  iGap,
  uGapPct,
  iGapPct,
  uGapDisplay,
  iGapDisplay,
}: {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uGapPct: number;
  iGapPct: number;
  uGapDisplay: string;
  iGapDisplay: string;
}) {
  const plot = lifePositionQuadrantPlot(uGap, iGap);
  const dotX = 50 + plot.x * 38;
  const dotY = 50 - plot.y * 38;
  const active = activeQuadrant(uGap, iGap);
  const otherSpan = lifePositionAxisBandRadialSpan(uGapPct, R_OUTER);
  const selfSpan = lifePositionAxisBandRadialSpan(iGapPct, R_OUTER);
  const activeQuad = QUADRANTS.find((q) => q.key === active)!;

  return (
    <div className="w-[19rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-base font-bold leading-snug text-slate-800">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-xs leading-snug text-slate-600">
        가로 자기(FC−AC) · 세로 타인(NP−CP)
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
            {QUADRANTS.map((q) => (
              <path
                key={q.key}
                d={sectorPathFull(q.base.start, q.base.end)}
                fill={q.key === active ? '#e8edf4' : '#f1f5f9'}
                fillOpacity={q.key === active ? 1 : 0.85}
              />
            ))}
            <path
              d={annulusSectorPath(
                otherSpan.inner,
                otherSpan.outer,
                activeQuad.other.start,
                activeQuad.other.end,
              )}
              fill={OTHER_FILL}
              fillOpacity={0.78}
            />
            <path
              d={annulusSectorPath(
                selfSpan.inner,
                selfSpan.outer,
                activeQuad.self.start,
                activeQuad.self.end,
              )}
              fill={SELF_FILL}
              fillOpacity={0.78}
            />
          </g>
          <BandGuideRings />
          <line x1={CX} y1="2" x2={CX} y2="98" stroke="#64748b" strokeWidth="0.55" />
          <line x1="2" y1={CY} x2="98" y2={CY} stroke="#64748b" strokeWidth="0.55" />
          <AxisScaleTicks />
          <text x={CX} y="7.5" textAnchor="middle" fill="#475569" fontSize="4.2" fontWeight="600">
            타인 +
          </text>
          <text x={CX} y="97" textAnchor="middle" fill="#475569" fontSize="4.2" fontWeight="600">
            타인 −
          </text>
          <text x="5" y={CY + 1.2} textAnchor="start" fill="#475569" fontSize="4" fontWeight="600">
            자기 −
          </text>
          <text x="95" y={CY + 1.2} textAnchor="end" fill="#475569" fontSize="4" fontWeight="600">
            자기 +
          </text>
          <circle cx={CX} cy={CY} r="10.5" fill="#cbd5e1" fillOpacity="0.95" stroke="#64748b" strokeWidth="0.45" />
          <text x={CX} y={CY - 1.2} textAnchor="middle" fill="#334155" fontSize="3.4" fontWeight="700">
            유형
          </text>
          <text x={CX} y={CY + 3.8} textAnchor="middle" fill="#0f172a" fontSize="3.2" fontWeight="700">
            {kind}
          </text>
          <circle cx={dotX} cy={dotY} r="3.2" fill="#0f172a" stroke="#fff" strokeWidth="0.7" />
        </svg>
        <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0 px-2 py-2 text-center leading-tight">
          <QuadrantLabel label="타인긍정" active={active === 'tl'} />
          <QuadrantLabel label="자타긍정" active={active === 'tr'} />
          <QuadrantLabel label="자타부정" active={active === 'bl'} />
          <QuadrantLabel label="자기긍정" active={active === 'br'} />
        </div>
      </div>
      <div className="mt-2 flex justify-center gap-3 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: OTHER_FILL }} />
          타인(NP−CP)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SELF_FILL }} />
          자기(FC−AC)
        </span>
      </div>
      <p className="mt-1.5 text-center text-sm font-medium leading-snug text-slate-700">
        타인 {uGapDisplay} · 자기 {iGapDisplay}
      </p>
    </div>
  );
}

function sectorPathFull(startDeg: number, endDeg: number) {
  const s = polarXY(R_OUTER, startDeg);
  const e = polarXY(R_OUTER, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${s.x} ${s.y} A ${R_OUTER} ${R_OUTER} 0 ${large} 1 ${e.x} ${e.y} Z`;
}

function QuadrantLabel({ label, active }: { label: string; active: boolean }) {
  return (
    <div
      className={`flex items-center justify-center px-1 ${
        active ? 'text-base font-bold text-slate-900' : 'text-sm font-semibold text-slate-600'
      }`}
    >
      {label}
    </div>
  );
}

function BandGuideRings() {
  const radii = [R_OUTER / 4, R_OUTER / 2, (3 * R_OUTER) / 4];
  return (
    <g fill="none" stroke="#cbd5e1" strokeWidth="0.35">
      {radii.map((r) => (
        <circle key={r} cx={CX} cy={CY} r={r} />
      ))}
    </g>
  );
}

function AxisScaleTicks() {
  const len = 1.6;
  const dists = [R_OUTER / 4, R_OUTER / 2, (3 * R_OUTER) / 4, R_OUTER];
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
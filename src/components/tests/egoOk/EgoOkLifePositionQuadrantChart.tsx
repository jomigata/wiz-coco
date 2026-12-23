'use client';

import { lifePositionQuadrantPlot } from '@/lib/egoOkLifePositionAnalysis';
import type { LifePositionKind } from '@/lib/egoOkScoring';

const QUADRANT_COPY = {
  tr: { title: '나·타인\n괜찮다', hint: '자타긍정' },
  tl: { title: '타인은 괜찮\n나는 힘들다', hint: '타인긍정' },
  bl: { title: '나·타인\n힘들다', hint: '자타부정' },
  br: { title: '나는 괜찮\n타인은 멀다', hint: '자기긍정' },
} as const;

function activeQuadrant(uGap: number, iGap: number): keyof typeof QUADRANT_COPY {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) return 'tr';
  if (uPos && !iPos) return 'tl';
  if (!uPos && !iPos) return 'bl';
  return 'br';
}

/** 첨부 원형 XY — 가로 자기(FC−AC), 세로 타인(NP−CP) */
export default function EgoOkLifePositionQuadrantChart({
  kind,
  uGap,
  iGap,
  uGapDisplay,
  iGapDisplay,
}: {
  kind: LifePositionKind;
  uGap: number;
  iGap: number;
  uGapDisplay: string;
  iGapDisplay: string;
}) {
  const plot = lifePositionQuadrantPlot(uGap, iGap);
  const dotX = 50 + plot.x * 38;
  const dotY = 50 - plot.y * 38;
  const active = activeQuadrant(uGap, iGap);
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#e8eaef] px-3 pb-3 pt-2.5 text-slate-800 shadow-sm">
      <p className="text-center text-sm font-bold leading-snug text-slate-800">인생태도 좌표</p>
      <p className="mt-0.5 text-center text-[10px] leading-snug text-slate-600">
        가로 자기(FC−AC) · 세로 타인(NP−CP)
      </p>
      <div className="relative mx-auto mt-2 aspect-square w-full max-w-[15rem]">
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`인생태도 ${kind}`}>
          <circle cx="50" cy="50" r="48" fill="#f4f5f8" stroke="#94a3b8" strokeWidth="0.6" />
          <line x1="50" y1="2" x2="50" y2="98" stroke="#64748b" strokeWidth="0.5" />
          <line x1="2" y1="50" x2="98" y2="50" stroke="#64748b" strokeWidth="0.5" />
          <AxisScaleTicks />
          {(['tr', 'tl', 'bl', 'br'] as const).map((key) => {
            const dim = key !== active;
            const fills: Record<typeof key, string> = {
              tr: 'M50 50 L98 50 L98 2 L50 2 Z',
              tl: 'M50 50 L50 2 L2 2 L2 50 Z',
              bl: 'M50 50 L2 50 L2 98 L50 98 Z',
              br: 'M50 50 L98 98 L98 50 L50 50 Z',
            };
            return (
              <path
                key={key}
                d={fills[key]}
                fill={dim ? '#e2e8f0' : '#cbd5e1'}
                fillOpacity={dim ? 0.35 : 0.55}
              />
            );
          })}
          <text x="50" y="8" textAnchor="middle" className="fill-slate-600 text-[3.2px] font-semibold">
            타인 +
          </text>
          <text x="50" y="96" textAnchor="middle" className="fill-slate-600 text-[3.2px] font-semibold">
            타인 −
          </text>
          <text x="6" y="52" textAnchor="start" className="fill-slate-600 text-[3px] font-semibold">
            자기 −
          </text>
          <text x="94" y="52" textAnchor="end" className="fill-slate-600 text-[3px] font-semibold">
            자기 +
          </text>
          <circle cx="50" cy="50" r="9" fill="#cbd5e1" fillOpacity="0.9" stroke="#64748b" strokeWidth="0.4" />
          <text x="50" y="49" textAnchor="middle" className="fill-slate-700 text-[3px] font-bold">
            유형
          </text>
          <text x="50" y="53.5" textAnchor="middle" className="fill-slate-900 text-[2.5px] font-bold">
            {kind}
          </text>
          <circle cx={dotX} cy={dotY} r="2.8" fill="#0f172a" stroke="#fff" strokeWidth="0.6" />
        </svg>
        <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 p-3 text-center text-[9px] leading-tight text-slate-600">
          <QuadrantLabel q="tl" active={active === 'tl'} />
          <QuadrantLabel q="tr" active={active === 'tr'} />
          <QuadrantLabel q="bl" active={active === 'bl'} />
          <QuadrantLabel q="br" active={active === 'br'} />
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] leading-snug text-slate-700">
        타인 {uGapDisplay} · 자기 {iGapDisplay}
      </p>
      <p className="mt-0.5 text-center text-[10px] text-slate-500">{QUADRANT_COPY[active].hint}</p>
    </div>
  );
}

function AxisScaleTicks() {
  const len = 1.4;
  const dists = [22, 38];
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const d of dists) {
    lines.push({ x1: 50 - len, y1: 50 - d, x2: 50 + len, y2: 50 - d });
    lines.push({ x1: 50 - len, y1: 50 + d, x2: 50 + len, y2: 50 + d });
    lines.push({ x1: 50 - d, y1: 50 - len, x2: 50 - d, y2: 50 + len });
    lines.push({ x1: 50 + d, y1: 50 - len, x2: 50 + d, y2: 50 + len });
  }
  return (
    <g stroke="#94a3b8" strokeWidth="0.35">
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
      ))}
    </g>
  );
}

function QuadrantLabel({ q, active }: { q: keyof typeof QUADRANT_COPY; active: boolean }) {
  const c = QUADRANT_COPY[q];
  const lines = c.title.split('\n');
  return (
    <div
      className={`flex flex-col items-center justify-center px-0.5 ${
        active ? 'font-bold text-slate-800' : 'font-normal text-slate-500'
      }`}
    >
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </div>
  );
}
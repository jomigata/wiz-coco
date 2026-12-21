'use client';

import { useMemo } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown } from '@/lib/egoOkPersonalityScaleBreakdown';
import EgoOkReportScrollRegion from '@/components/tests/egoOk/EgoOkReportScrollRegion';

/** 종합 요약용 — 성격 소척도 한눈에 */
export default function EgoOkReportScaleBreakdownSummary({ report }: { report: EgoOkReport }) {
  const rows = useMemo(() => buildPersonalityScaleBreakdown(report), [report]);

  return (
    <EgoOkReportScrollRegion
      className="rounded-lg border border-slate-100 bg-slate-50/50"
      scrollClassName="overflow-x-auto"
      axes="horizontal"
    >
      <table className="w-full min-w-[28rem] text-left text-xs text-slate-700">
        <thead>
          <tr className="border-b border-slate-200 bg-white/80 text-[11px] uppercase text-slate-500">
            <th className="px-2 py-1.5">형태</th>
            <th className="px-2 py-1.5">소척도</th>
            <th className="px-2 py-1.5 text-right">점수</th>
            <th className="px-2 py-1.5 text-right">%</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.scaleType} className="border-b border-slate-100/80">
              <td className="px-2 py-1 font-mono font-bold">{row.formTag}</td>
              <td className="px-2 py-1 text-slate-600">{row.minor.replace(/\s*\(\d+문항\)\s*$/, '')}</td>
              <td className="px-2 py-1 text-right font-mono tabular-nums">
                {row.raw}/{row.maxScore}
              </td>
              <td className="px-2 py-1 text-right font-mono tabular-nums">{row.pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </EgoOkReportScrollRegion>
  );
}

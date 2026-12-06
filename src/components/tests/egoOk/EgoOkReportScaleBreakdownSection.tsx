'use client';

import { useMemo } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import {
  buildPersonalityScaleBreakdown,
  groupBreakdownByMajor,
  groupBreakdownByMiddle,
  type PersonalityScaleBreakdownRow,
} from '@/lib/egoOkPersonalityScaleBreakdown';
import { aggregateScaleCriteria } from '@/lib/egoOkItemScaleCriteria';
import {
  egoOkReportSectionNumber,
  formatEgoOkSectionTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';

function scaleMinorLabel(minor: string): string {
  return minor.replace(/\s*\(\d+문항\)\s*$/, '').trim();
}

function scaleMajorHeading(major: string): string {
  if (major.includes('90문항')) return '척도별 특징';
  return major;
}

function ScaleRowCard({ row }: { row: PersonalityScaleBreakdownRow }) {
  const nav = useEgoOkReportTabNav();
  const tabNo = egoOkReportSectionNumber(row.relatedTabId);
  const barPct = Math.min(100, row.pct);
  const { criteriaLines, tipLines } = useMemo(
    () => aggregateScaleCriteria(row.itemNos),
    [row.itemNos],
  );

  return (
    <button
      type="button"
      onClick={() => nav?.selectTab(row.relatedTabId)}
      className="flex w-full flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3.5 text-left shadow-sm ring-1 ring-slate-100 transition hover:border-indigo-200 hover:ring-indigo-200/70"
    >
      <div>
        <p className="text-xs font-semibold tracking-wide text-slate-500">{row.middle}</p>
        <p className="mt-0.5 text-sm font-bold text-slate-800">{scaleMinorLabel(row.minor)}</p>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-lg font-bold tabular-nums text-indigo-700">
          {row.raw}
          <span className="text-sm font-medium text-slate-500"> / {row.maxScore}</span>
        </p>
        <p className="font-mono text-sm font-semibold tabular-nums text-slate-600">{row.pct}%</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-400"
          style={{ width: `${barPct}%` }}
        />
      </div>
      {criteriaLines.length > 0 ? (
        <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
          {criteriaLines.slice(0, 3).map((line) => (
            <p key={line} className="text-xs leading-relaxed text-slate-600">
              {line}
            </p>
          ))}
          {tipLines[0] ? (
            <p className="text-xs leading-relaxed text-indigo-700/90">{tipLines[0]}</p>
          ) : null}
        </div>
      ) : null}
      {tabNo != null ? (
        <p className="text-xs font-medium text-indigo-600">
          → {formatEgoOkSectionTitle(tabNo, '상세 탭')} 이동
        </p>
      ) : null}
    </button>
  );
}

export default function EgoOkReportScaleBreakdownSection({ report }: { report: EgoOkReport }) {
  const rows = useMemo(() => buildPersonalityScaleBreakdown(report), [report]);
  const byMajor = useMemo(() => groupBreakdownByMajor(rows), [rows]);

  return (
    <section className="mt-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/30 to-white p-4 ring-1 ring-indigo-50">
      <header className="mb-4 border-b border-indigo-100/80 pb-3">
        <h2 className="text-base font-bold text-slate-900">척도별 특징</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          각 소척도의 점수·비율과 척도기준·활용 요약입니다. 카드를 선택하면 연결된 상세 탭에서 더 볼 수
          있습니다.
        </p>
      </header>

      <div className="space-y-5">
        {byMajor.map(({ major, rows: majorRows }) => (
          <div key={major}>
            <h3 className="mb-2 text-sm font-bold tracking-wide text-indigo-700">{scaleMajorHeading(major)}</h3>
            <div className="space-y-4">
              {groupBreakdownByMiddle(majorRows).map(({ middle, rows: midRows }) => (
                <div key={middle}>
                  <p className="mb-2 text-sm font-semibold text-slate-700">{middle}</p>
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {midRows.map((row) => (
                      <ScaleRowCard key={row.scaleType} row={row} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
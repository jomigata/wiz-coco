'use client';

import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  buildValidityScaleDisplayRows,
  validityOverallClientSummary,
} from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile, ValidityScaleStatus, ValidityTraffic } from '@/lib/egoOkValidity';

function trafficDot(overall: ValidityTraffic): string {
  if (overall === 'normal') return '●';
  if (overall === 'caution') return '▲';
  return '■';
}

function trafficColor(overall: ValidityTraffic): string {
  if (overall === 'normal') return 'text-emerald-400';
  if (overall === 'caution') return 'text-amber-400';
  return 'text-rose-400';
}

function statusKo(status: ValidityScaleStatus): string {
  if (status === 'normal') return '정상';
  if (status === 'caution') return '주의';
  return '무효';
}

function statusClass(status: ValidityScaleStatus): string {
  if (status === 'normal') return 'text-emerald-300 bg-emerald-500/15 ring-emerald-400/40';
  if (status === 'caution') return 'text-amber-200 bg-amber-500/15 ring-amber-400/40';
  return 'text-rose-200 bg-rose-500/15 ring-rose-400/40';
}

export function ValidityTable({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div
          key={row.id}
          className="rounded-xl border border-white/10 bg-black/20 p-3 sm:p-4"
        >
          <div className="flex flex-wrap items-center gap-2 gap-y-1">
            <h4 className="text-sm font-semibold text-white">{row.label}</h4>
            <span
              className={`inline-flex rounded-md px-2 py-0.5 text-xs font-bold ring-1 ${statusClass(row.status)}`}
            >
              {statusKo(row.status)}
            </span>
            <span className="font-mono text-xs text-slate-400">{row.resultLine}</span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 text-sm leading-relaxed text-slate-300">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                해석 기준
              </p>
              <p>{row.criteriaWhat}</p>
              <ul className="space-y-1 text-xs text-slate-400">
                {row.criteriaBands.map((band) => (
                  <li key={band} className="rounded-md bg-black/25 px-2 py-1 ring-1 ring-white/5">
                    {band}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2 text-sm leading-relaxed">
              <p className="text-slate-300">
                <span className="font-semibold text-sky-200">내담자 · </span>
                {row.clientNote}
              </p>
              <p className="text-slate-300">
                <span className="font-semibold text-violet-200">상담사 · </span>
                {row.counselorNote}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ValidityOverallBlock({ validity }: { validity: EgoOkValidityProfile }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-slate-200">
        <span className={trafficColor(validity.overall)}>
          {trafficDot(validity.overall)} {validity.overallTitle}
        </span>
      </p>
      <p className="text-sm leading-relaxed text-slate-300">
        <span className="font-semibold text-sky-200">내담자 · </span>
        {validityOverallClientSummary(validity.overall)}
      </p>
      <p className="text-sm leading-relaxed text-slate-300">
        <span className="font-semibold text-violet-200">상담사 · </span>
        {validity.overallSummary}
      </p>
      <p className="text-[11px] text-slate-500">
        ● 정상(유효) · ▲ 주의(조건부 해석) · ■ 무효(재검사 권고)
      </p>
    </div>
  );
}

export default function EgoOkValiditySection({
  validity,
  embedded,
}: {
  validity: EgoOkValidityProfile;
  embedded?: boolean;
}) {
  if (embedded) {
    return (
      <div className="flex flex-col gap-3">
        <ReportInsightBlock tone="indigo" title="검사 반응 품질 (타당도)">
          <p className="text-sm leading-relaxed text-slate-400">
            성격 점수와 별도로, 응답이 얼마나 믿을 만한지 네 가지로 요약합니다.
          </p>
        </ReportInsightBlock>
        <ReportInsightBlock tone="amber" title="종합 판정">
          <ValidityOverallBlock validity={validity} />
        </ReportInsightBlock>
        <ReportInsightBlock tone="sky" title="지표별 요약">
          <ValidityTable validity={validity} />
        </ReportInsightBlock>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border-2 border-white bg-slate-900/50 p-5 shadow-xl sm:p-6">
      <header className="border-b border-white pb-4">
        <h2 className="text-lg font-semibold text-white">검사 반응 품질 (타당도)</h2>
        <p className="mt-1 text-sm text-slate-400">
          성격 점수와 별도로, 응답이 얼마나 믿을 만한지 네 가지로 요약합니다.
        </p>
      </header>
      <div className="mt-4 rounded-lg border border-white bg-black/25 p-4">
        <p className="text-xs font-semibold text-slate-400">[ 종합 판정 ]</p>
        <div className="mt-2">
          <ValidityOverallBlock validity={validity} />
        </div>
      </div>
      <div className="mt-6">
        <ValidityTable validity={validity} />
      </div>
    </section>
  );
}
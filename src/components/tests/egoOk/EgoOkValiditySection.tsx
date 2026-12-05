'use client';

import EgoOkValidityOverviewChart from '@/components/tests/egoOk/EgoOkValidityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  buildValidityScaleDisplayRows,
  validityOverallBlurb,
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

function statusPillClass(status: ValidityScaleStatus): string {
  if (status === 'normal') return 'text-emerald-200 bg-emerald-500/20 ring-emerald-400/35';
  if (status === 'caution') return 'text-amber-100 bg-amber-500/20 ring-amber-400/35';
  return 'text-rose-100 bg-rose-500/20 ring-rose-400/35';
}

function ValidityEmphasisText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={index} className="font-semibold text-slate-100">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function ValidityScaleList({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);

  return (
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-col gap-1.5 px-3 py-3 sm:flex-row sm:items-start sm:gap-3 sm:px-4">
          <div className="flex min-w-[7.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
            <span className="text-sm font-semibold text-white">{row.shortLabel}</span>
            <span
              className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ${statusPillClass(row.status)}`}
            >
              {statusKo(row.status)}
            </span>
          </div>
          <div className="min-w-0 space-y-2 text-sm leading-relaxed">
            <p className="text-slate-200">{row.purpose}</p>
            <p className="text-xs leading-relaxed text-slate-400">
              <span className="font-semibold text-slate-500">참고 예 · </span>
              {row.examples}
            </p>
            <p className="rounded-lg bg-white/5 px-2.5 py-2 text-slate-300 ring-1 ring-white/10">
              <span className="font-semibold text-sky-200/90">이번 결과 · </span>
              <ValidityEmphasisText text={row.resultDetail} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ValidityHero({ validity }: { validity: EgoOkValidityProfile }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <EgoOkValidityOverviewChart validity={validity} />
      <div className="min-w-0 flex-1 space-y-2 sm:pl-2">
        <p className="text-base font-semibold text-slate-100">
          <span className={trafficColor(validity.overall)}>
            {trafficDot(validity.overall)} {validity.overallTitle}
          </span>
        </p>
        <p className="text-sm leading-relaxed text-slate-300">{validityOverallBlurb(validity)}</p>
      </div>
    </div>
  );
}

export function ValidityTable({ validity }: { validity: EgoOkValidityProfile }) {
  return <ValidityScaleList validity={validity} />;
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
          <ValidityHero validity={validity} />
        </ReportInsightBlock>
        <ReportInsightBlock tone="sky" title="지표별 요약">
          <ValidityScaleList validity={validity} />
        </ReportInsightBlock>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border-2 border-white bg-slate-900/50 p-5 shadow-xl sm:p-6">
      <header className="border-b border-white pb-4">
        <h2 className="text-lg font-semibold text-white">검사 반응 품질 (타당도)</h2>
      </header>
      <div className="mt-4 rounded-lg border border-white/15 bg-black/25 p-4">
        <ValidityHero validity={validity} />
      </div>
      <div className="mt-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">지표별 요약</h3>
        <ValidityScaleList validity={validity} />
      </div>
    </section>
  );
}
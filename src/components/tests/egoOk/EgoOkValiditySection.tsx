'use client';

import EgoOkValidityOverviewChart from '@/components/tests/egoOk/EgoOkValidityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  buildValidityScaleDisplayRows,
  VALIDITY_STATUS_APPLICATION_ITEMS,
  type ValidityApplicationGuideKind,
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
            <p className="rounded-lg bg-white/5 px-2.5 py-2 text-slate-300 ring-1 ring-white/10">
              <span className="font-semibold text-slate-300">이번 결과 · </span>
              <span className={`font-semibold ${validityJudgmentAccentClass(row.status)}`}>
                ({row.trustPercent}%){' '}
              </span>
              {row.resultDetail}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function validityJudgmentAccentClass(kind: ValidityApplicationGuideKind | ValidityScaleStatus): string {
  if (kind === 'normal') return 'text-emerald-400';
  if (kind === 'caution') return 'text-amber-400';
  if (kind === 'invalid') return 'text-rose-400';
  return 'text-slate-400';
}

function ValidityStatusApplicationGuide() {
  return (
    <div className="mb-4 space-y-1.5 rounded-lg bg-white/5 px-3 py-2.5 text-xs leading-relaxed text-slate-400 ring-1 ring-white/10">
      <p className="font-semibold text-slate-300">판정 적용 안내</p>
      <ul className="space-y-1.5">
        {VALIDITY_STATUS_APPLICATION_ITEMS.map((item) => (
          <li key={item.kind}>
            {item.label ? (
              <span className={`font-semibold ${validityJudgmentAccentClass(item.kind)}`}>
                {item.icon} {item.label}
                <span className="font-normal text-slate-500"> · </span>
              </span>
            ) : null}
            <span className="text-slate-400">{item.body}</span>
          </li>
        ))}
      </ul>
    </div>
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
          <ValidityStatusApplicationGuide />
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
        <ValidityStatusApplicationGuide />
        <ValidityHero validity={validity} />
      </div>
      <div className="mt-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">지표별 요약</h3>
        <ValidityScaleList validity={validity} />
      </div>
    </section>
  );
}
'use client';

import { useState } from 'react';
import EgoOkValidityTabChart from '@/components/tests/egoOk/EgoOkValidityTabChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  buildValidityScaleDisplayRows,
  VALIDITY_STATUS_APPLICATION_ITEMS,
  validityOverallBlurb,
  VALIDITY_ANY_INVALID_RETEST_NOTICE,
  type ValidityEvidencePart,
  type ValidityEvidenceTone,
  type ValidityScaleEvidenceBlock,
  type ValidityScaleId,
} from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile, ValidityScaleStatus, ValidityTraffic } from '@/lib/egoOkValidity';
import {
  egoOkValidityJudgmentAccentClass,
  egoOkValidityStatusPillClass,
} from '@/lib/egoOkValidityStatusStyle';

function trafficDot(overall: ValidityTraffic): string {
  if (overall === 'normal') return '●';
  if (overall === 'caution') return '▲';
  return '■';
}

function trafficColor(overall: ValidityTraffic): string {
  return egoOkValidityJudgmentAccentClass(overall);
}

function statusKo(status: ValidityScaleStatus): string {
  if (status === 'normal') return '정상';
  if (status === 'caution') return '주의';
  return '무효';
}

function evidencePartClass(tone?: ValidityEvidenceTone): string {
  switch (tone) {
    case 'accent':
      return 'font-semibold text-amber-200';
    case 'metric':
      return 'font-semibold tabular-nums text-sky-200';
    case 'ok':
      return 'font-semibold text-emerald-300';
    case 'warn':
      return 'font-semibold text-amber-300';
    case 'bad':
      return 'font-semibold text-rose-300';
    default:
      return 'text-slate-300';
  }
}

function EvidenceSentence({ parts }: { parts: ValidityEvidencePart[] }) {
  return (
    <p className="[word-break:keep-all] text-slate-300">
      {parts.map((part, index) => (
        <span key={`${index}-${part.text}`} className={evidencePartClass(part.tone)}>
          {part.text}
        </span>
      ))}
    </p>
  );
}

function ValidityEvidencePanel({
  blocks,
  'aria-label': ariaLabel,
}: {
  blocks: ValidityScaleEvidenceBlock[];
  'aria-label'?: string;
}) {
  return (
    <div
      className="rounded-lg border border-sky-400/25 bg-sky-950/35 px-3 py-2.5 text-sm leading-relaxed ring-1 ring-sky-400/20 sm:text-base"
      role="region"
      aria-label={ariaLabel}
    >
      <p className="mb-2 font-semibold text-sky-200">상세보기</p>
      <div className="space-y-2.5">
        {blocks.map((block, index) => (
          <div key={`${index}-${block.heading}`}>
            <p className="mb-0.5 text-sm font-semibold text-violet-200/95 sm:text-base">
              <span className="tabular-nums text-violet-300/80">{index + 1}.</span> {block.heading}
            </p>
            <EvidenceSentence parts={block.parts} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidityScaleList({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);
  const [detailId, setDetailId] = useState<ValidityScaleId | null>(null);

  return (
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
      {rows.map((row) => {
        const open = detailId === row.id;
        return (
          <li key={row.id} className="flex flex-col gap-1.5 px-3 py-3 sm:flex-row sm:items-start sm:gap-4 sm:px-4">
            <div className="flex min-w-[7.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
              <span className="text-sm font-semibold text-white sm:text-base">{row.shortLabel}</span>
              <span
                className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ${egoOkValidityStatusPillClass(row.status)}`}
              >
                {statusKo(row.status)}
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-2 text-sm leading-relaxed sm:text-base">
              <p className="text-slate-200">{row.purpose}</p>
              <div className="rounded-lg bg-white/[0.12] px-2.5 py-2.5 text-slate-200 ring-1 ring-white/15">
                <p className="[word-break:keep-all]">
                  <span className="font-semibold text-slate-200">이번 결과 · </span>
                  {row.resultDetail}
                </p>
                <button
                  type="button"
                  className="mt-1.5 text-left text-sm font-semibold text-sky-300 underline-offset-2 hover:text-sky-200 hover:underline sm:text-base"
                  aria-expanded={open}
                  onClick={() => setDetailId(open ? null : row.id)}
                >
                  상세보기 {open ? '▲' : '▼'}
                </button>
              </div>
              {open ? (
                <ValidityEvidencePanel blocks={row.evidence} aria-label={`${row.shortLabel} 상세보기`} />
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ValidityStatusApplicationGuide() {
  return (
    <div className="mt-4 w-full space-y-1.5 rounded-lg bg-white/5 px-3 py-2.5 text-sm leading-relaxed text-slate-400 ring-1 ring-white/10 sm:text-base">
      <p className="font-semibold text-slate-300">판정 적용 안내</p>
      <ul className="space-y-1.5">
        {VALIDITY_STATUS_APPLICATION_ITEMS.map((item) => (
          <li key={item.kind}>
            {item.label ? (
              <span className={`font-semibold ${egoOkValidityJudgmentAccentClass(item.kind)}`}>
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

const VALIDITY_RESULT_TITLE = '타당도 결과';

/** 타당도 탭은 리포트 패널 너비를 그대로 쓴다. */
const VALIDITY_TAB_CENTER_SHELL = 'w-full max-w-none';

function ValidityHero({ validity }: { validity: EgoOkValidityProfile }) {
  const chartColumnClass =
    'mx-auto w-full max-w-[15.5rem] shrink-0 sm:mx-0 sm:max-w-[17rem]';

  return (
    <div className="flex w-full flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div className={chartColumnClass}>
        <EgoOkValidityTabChart validity={validity} />
      </div>
      <div className="min-w-0 flex-1 space-y-2 sm:pl-1">
        <p className="text-base font-semibold text-slate-100">
          <span className={trafficColor(validity.overall)}>
            {trafficDot(validity.overall)} {validity.overallTitle}
          </span>
        </p>
        <p className="text-sm leading-relaxed text-slate-300 sm:text-base">{validityOverallBlurb(validity)}</p>
        <p className="text-sm leading-relaxed text-slate-400 [word-break:keep-all] sm:text-base">
          - {VALIDITY_ANY_INVALID_RETEST_NOTICE}
        </p>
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
      <div className={`flex flex-col gap-3 ${VALIDITY_TAB_CENTER_SHELL}`}>
        <ReportInsightBlock
          tone="indigo"
          title={
            <span className="text-base font-bold tracking-tight sm:text-lg">{VALIDITY_RESULT_TITLE}</span>
          }
        >
          <ValidityHero validity={validity} />
        </ReportInsightBlock>
        <ReportInsightBlock
          tone="sky"
          title={<span className="text-base font-bold tracking-tight sm:text-lg">지표별 요약</span>}
        >
          <ValidityScaleList validity={validity} />
        </ReportInsightBlock>
        <ValidityStatusApplicationGuide />
      </div>
    );
  }

  return (
    <section
      className={`rounded-2xl border-2 border-white bg-slate-900/50 p-5 shadow-xl sm:p-6 ${VALIDITY_TAB_CENTER_SHELL}`}
    >
      <header className="border-b border-white/15 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/90">타당도</p>
        <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">{VALIDITY_RESULT_TITLE}</h2>
      </header>
      <div className="mt-4 rounded-lg border border-white/15 bg-black/25 p-4">
        <ValidityHero validity={validity} />
      </div>
      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold tracking-wide text-slate-300 sm:text-base">지표별 요약</h3>
        <ValidityScaleList validity={validity} />
      </div>
      <ValidityStatusApplicationGuide />
    </section>
  );
}
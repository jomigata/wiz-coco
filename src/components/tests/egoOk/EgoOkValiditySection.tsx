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

/** 지표 블록 교차 배경 — 짝수: 기존 목록 톤 / 홀수: 구「이번 결과」박스 톤 */
const VALIDITY_SCALE_ROW_BG = ['bg-black/15', 'bg-white/[0.12]'] as const;

function ValidityScaleList({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);
  const [detailId, setDetailId] = useState<ValidityScaleId | null>(null);

  return (
    <ul className="overflow-hidden rounded-xl border border-white/10">
      {rows.map((row, index) => {
        const open = detailId === row.id;
        const rowBg = VALIDITY_SCALE_ROW_BG[index % 2]!;
        return (
          <li
            key={row.id}
            className={`flex flex-col gap-1.5 border-b border-white/10 px-3 py-3 last:border-b-0 ${rowBg}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-white sm:text-base">{row.shortLabel}</span>
              <span
                className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ${egoOkValidityStatusPillClass(row.status)}`}
              >
                {statusKo(row.status)}
              </span>
            </div>
            <div className="min-w-0 space-y-2 text-sm leading-relaxed sm:text-base">
              <p className="text-slate-200">{row.purpose}</p>
              <p className="[word-break:keep-all] text-slate-200">{row.resultDetail}</p>
              <button
                type="button"
                className="text-left text-sm font-semibold text-sky-300 underline-offset-2 hover:text-sky-200 hover:underline sm:text-base"
                aria-expanded={open}
                onClick={() => setDetailId(open ? null : row.id)}
              >
                상세보기 {open ? '▲' : '▼'}
              </button>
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

/** 핸드폰 기준 폭 · 넓은 화면에서는 중앙 정렬 */
const VALIDITY_TAB_CENTER_SHELL = 'mx-auto w-full max-w-[26rem]';

function ValidityHero({ validity }: { validity: EgoOkValidityProfile }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mx-auto w-full max-w-[15.5rem] shrink-0">
        <EgoOkValidityTabChart validity={validity} />
      </div>
      <div className="min-w-0 space-y-2">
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
'use client';

import EgoOkValidityTabChart from '@/components/tests/egoOk/EgoOkValidityTabChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  buildValidityScaleDisplayRows,
  VALIDITY_STATUS_APPLICATION_ITEMS,
  validityOverallBlurb,
  VALIDITY_ANY_INVALID_RETEST_NOTICE,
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

/** 지표별 요약 1~4 — 패널 타이틀과 동일 계열의 입체 사각 번호 */
function ValidityIndicatorOrdinal({ n }: { n: number }) {
  return (
    <span
      className="relative mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300/35 bg-gradient-to-b from-[#7a8799] via-[#657386] to-[#556070] text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(30,41,59,0.45),0_2px_6px_rgba(0,0,0,0.28)]"
      aria-hidden
    >
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.18)_0%,transparent_42%,rgba(15,23,42,0.15)_100%)]" />
      <span className="relative drop-shadow-sm">{n}</span>
    </span>
  );
}

function ValidityScaleList({ validity }: { validity: EgoOkValidityProfile }) {
  const rows = buildValidityScaleDisplayRows(validity);

  return (
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
      {rows.map((row, index) => (
        <li
          key={row.id}
          className="flex items-start gap-2.5 px-3 py-2 sm:gap-3 sm:px-3.5"
        >
          <ValidityIndicatorOrdinal n={index + 1} />
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:gap-3">
          <div className="flex min-w-[7rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-0.5">
            <span className="text-xs font-semibold text-white sm:text-sm">{row.shortLabel}</span>
            <span
              className={`inline-flex rounded-md px-1.5 py-px text-[10px] font-bold ring-1 ${egoOkValidityStatusPillClass(row.status)}`}
            >
              {statusKo(row.status)}
            </span>
          </div>
          <div className="min-w-0 flex-1 text-xs leading-snug sm:text-sm sm:leading-relaxed">
            <p className="text-slate-200">{row.purpose}</p>
          </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ValidityStatusApplicationGuide() {
  return (
    <div className="mt-3 w-full space-y-1 rounded-lg bg-white/5 px-2.5 py-2 text-[11px] leading-snug text-slate-400 ring-1 ring-white/10 sm:text-xs sm:leading-relaxed">
      <p className="text-xs font-semibold text-slate-300 sm:text-[13px]">판정 적용 안내</p>
      <ul className="space-y-1">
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

/** 첨부 스크린샷(753px) 기준 최대 폭 · 넓은 화면은 중앙 정렬 */
const VALIDITY_TAB_CENTER_SHELL = 'mx-auto w-full max-w-[753px]';

function ValidityHero({ validity }: { validity: EgoOkValidityProfile }) {
  const chartColumnClass =
    'mx-auto w-full max-w-[12.5rem] shrink-0 sm:mx-0 sm:max-w-[13.5rem]';

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className={chartColumnClass}>
        <EgoOkValidityTabChart validity={validity} />
      </div>
      <div className="min-w-0 flex-1 space-y-1 sm:pl-0.5">
        <p className="text-sm font-semibold text-slate-100">
          <span className={trafficColor(validity.overall)}>
            {trafficDot(validity.overall)} {validity.overallTitle}
          </span>
        </p>
        <p className="text-xs leading-snug text-slate-300 sm:text-sm sm:leading-relaxed">
          {validityOverallBlurb(validity)}
        </p>
        <p className="text-xs leading-snug text-slate-400 [word-break:keep-all] sm:text-sm sm:leading-relaxed">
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
          compact
          tone="indigo"
          className="!py-2.5"
          title={
            <span className="text-sm font-bold tracking-tight sm:text-base">{VALIDITY_RESULT_TITLE}</span>
          }
        >
          <ValidityHero validity={validity} />
        </ReportInsightBlock>
        <ReportInsightBlock
          compact
          tone="sky"
          title={<span className="text-sm font-bold tracking-tight sm:text-base">지표별 요약</span>}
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

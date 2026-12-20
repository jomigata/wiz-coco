'use client';

import { EgoOkValidityCounselorInlineDetail } from '@/components/tests/egoOk/EgoOkValidityCounselorDetailPanel';
import EgoOkValidityTabChart from '@/components/tests/egoOk/EgoOkValidityTabChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { buildValidityCounselorScaleDetails } from '@/lib/egoOkValidityCounselorDetail';
import {
  buildValidityScaleDisplayRows,
  VALIDITY_STATUS_APPLICATION_ITEMS,
  validityOverallBlurb,
  VALIDITY_ANY_INVALID_RETEST_NOTICE,
  type ValidityScaleId,
} from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile, ValidityScaleStatus, ValidityTraffic } from '@/lib/egoOkValidity';
import {
  egoOkValidityJudgmentAccentClass,
  egoOkValidityStatusPillClass,
} from '@/lib/egoOkValidityStatusStyle';
import {
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportAccentBody,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { useCallback, useMemo, useState } from 'react';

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
      className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/[0.12] bg-[#374151] text-[10px] font-bold leading-none text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.35),0_1px_4px_rgba(0,0,0,0.25)]"
      aria-hidden
    >
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,transparent_55%)]" />
      <span className="relative">{n}</span>
    </span>
  );
}

function ValidityScaleList({
  validity,
  answers,
  openDetailScaleId,
  onOpenDetail,
}: {
  validity: EgoOkValidityProfile;
  answers?: Record<string, number>;
  openDetailScaleId: ValidityScaleId | null;
  onOpenDetail: (id: ValidityScaleId) => void;
}) {
  const rows = buildValidityScaleDisplayRows(validity);
  const detailsById = useMemo(() => {
    const list = buildValidityCounselorScaleDetails(validity, answers);
    return Object.fromEntries(list.map((d) => [d.row.id, d])) as Record<
      ValidityScaleId,
      (typeof list)[number]
    >;
  }, [validity, answers]);

  return (
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
      {rows.map((row, index) => {
        const detailOpen = openDetailScaleId === row.id;
        const detail = detailsById[row.id];
        return (
          <li
            key={row.id}
            className="px-3 py-2 sm:px-3.5"
          >
            <div className="grid grid-cols-[1.5rem_3.75rem_2.5rem_minmax(0,1fr)] items-start gap-x-1 gap-y-1.5">
              <ValidityIndicatorOrdinal n={index + 1} />
              <span className="text-xs font-semibold leading-tight text-white sm:text-sm">{row.shortLabel}</span>
              <div className="flex justify-end">
                <span
                  className={`inline-flex items-center rounded-md px-1.5 py-px text-[10px] font-bold leading-none ring-1 ${egoOkValidityStatusPillClass(row.status)}`}
                >
                  {statusKo(row.status)}
                </span>
              </div>
              <div className="col-span-4 flex min-w-0 items-start justify-between gap-2 sm:col-span-1 sm:pl-5">
                <p className="min-w-0 flex-1 text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
                  <EgoOkReportAccentBody text={row.purpose} />
                </p>
                <button
                  type="button"
                  onClick={() => onOpenDetail(row.id)}
                  aria-expanded={detailOpen}
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition sm:text-[11px] ${
                    detailOpen
                      ? 'border-sky-300/50 bg-sky-500/25 text-sky-100'
                      : 'border-sky-400/35 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20'
                  }`}
                >
                  {detailOpen ? '닫기' : '상세보기'}
                </button>
              </div>
            </div>
            {detailOpen && detail ? (
              <div className="mt-2 sm:pl-[4.75rem]">
                <EgoOkValidityCounselorInlineDetail detail={detail} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function ValidityStatusApplicationGuide() {
  return (
    <div className="mt-3 w-full space-y-1.5 rounded-lg bg-white/5 px-2.5 py-2.5 text-[11px] leading-[1.55] text-slate-400 ring-1 ring-white/10 sm:text-xs sm:leading-[1.6]">
      <p className="text-xs font-semibold text-slate-100 sm:text-[13px]">판정 적용 안내</p>
      <ul className="space-y-1">
        {VALIDITY_STATUS_APPLICATION_ITEMS.map((item) => (
          <li key={item.kind}>
            {item.label ? (
              <span className={`font-semibold ${egoOkValidityJudgmentAccentClass(item.kind)}`}>
                {item.icon} {item.label}
                <span className="font-normal text-slate-500"> · </span>
              </span>
            ) : null}
            <span className="text-slate-200">
              <EgoOkReportAccentBody text={item.body} />
            </span>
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
        <p className={EGO_OK_REPORT_READABLE_BODY_COMPACT}>
          <EgoOkReportAccentBody text={validityOverallBlurb(validity)} />
        </p>
        <p className={`mt-1 ${EGO_OK_REPORT_READABLE_BODY_COMPACT} text-slate-200`}>
          - <EgoOkReportAccentBody text={VALIDITY_ANY_INVALID_RETEST_NOTICE} />
        </p>
      </div>
    </div>
  );
}

export function ValidityTable({
  validity,
  answers,
}: {
  validity: EgoOkValidityProfile;
  answers?: Record<string, number>;
}) {
  const [openId, setOpenId] = useState<ValidityScaleId | null>(null);
  const toggleDetail = useCallback((id: ValidityScaleId) => {
    setOpenId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <ValidityScaleList
      validity={validity}
      answers={answers}
      openDetailScaleId={openId}
      onOpenDetail={toggleDetail}
    />
  );
}

export default function EgoOkValiditySection({
  validity,
  embedded,
  answers,
}: {
  validity: EgoOkValidityProfile;
  embedded?: boolean;
  /** 상담사 상세 — 문항별 응답 표시용 (99문항 원응답) */
  answers?: Record<string, number>;
}) {
  const [openDetailScaleId, setOpenDetailScaleId] = useState<ValidityScaleId | null>(null);

  const toggleCounselorDetail = useCallback((id: ValidityScaleId) => {
    setOpenDetailScaleId((prev) => {
      const next = prev === id ? null : id;
      if (next) {
        requestAnimationFrame(() => {
          document.getElementById(`validity-detail-${next}`)?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        });
      }
      return next;
    });
  }, []);

  const summaryList = (
    <ValidityScaleList
      validity={validity}
      answers={answers}
      openDetailScaleId={openDetailScaleId}
      onOpenDetail={toggleCounselorDetail}
    />
  );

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
          {summaryList}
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
        {summaryList}
      </div>
      <ValidityStatusApplicationGuide />
    </section>
  );
}
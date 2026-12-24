'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import EgoOkLifePositionQuadrantChart from '@/components/tests/egoOk/EgoOkLifePositionQuadrantChart';
import type { LifePositionAxisQuickRead } from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
  EgoOkReportReadableLines,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { scrollReportPanelElementToVisibleTop } from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  buildLifePositionAnalysisRows,
  buildLifePositionOverviewSummary,
  formatLifePositionAxisGapPctVisual,
  LIFE_POSITION_AXIS_GAP_RULES,
  LIFE_POSITION_ZERO_GAP_PCT_VISUAL,
  lifePositionBandTone,
  type LifePositionAnalysisRow,
  type LifePositionAxisId,
} from '@/lib/egoOkLifePositionAnalysis';
import type { EgoOkReport } from '@/lib/egoOkScoring';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

const LIFE_ANALYSIS_LIST_HINT =
  '종합 인생태도와 타인·자기 축을 순서대로 봅니다. 축 차이가 부정 쪽이면 상담 우선순위를 높입니다.';

const METRIC_SEP = 'mx-1.5 shrink-0 text-slate-600/90 select-none';

function lifePositionMetricStripShell(): string {
  return 'flex w-full flex-wrap items-center gap-y-0.5 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
}

function EgoOkAnalysisSectionSubtitle({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <p
      className={`font-normal leading-snug text-slate-400/90 ${compact ? 'mb-1 text-[11px]' : 'mb-2 text-xs'}`}
    >
      {children}
    </p>
  );
}

function LifePositionRowDetailAffordance({
  compact,
  variant = 'inline',
}: {
  compact?: boolean;
  /** 2·3번 행 — 타이틀 위 중앙 겹침 시 대비 강화 */
  variant?: 'inline' | 'overlay';
}) {
  const textSize = compact ? 'text-xs' : 'text-xs sm:text-[13px]';
  const shell =
    variant === 'overlay'
      ? 'border-white/25 bg-slate-950/92 shadow-md ring-1 ring-white/20 backdrop-blur-[2px]'
      : 'border-sky-400/35 bg-slate-900/80 ring-1 ring-sky-500/25';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 font-semibold leading-none tracking-tight text-sky-50 ${textSize} ${shell}`}
    >
      상세보기
      <svg
        className="h-4 w-4 shrink-0 rotate-90 text-sky-300"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden
      >
        <path d="M7.75 5.25 12.5 10l-4.75 4.75V5.25z" />
      </svg>
    </span>
  );
}

function LifePositionInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`${main} font-semibold text-slate-300`}>해석 기준</span>
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-sky-200/90 ring-1 ring-white/10 ${badge}`}
      >
        차이 %
      </span>
    </span>
  );
}

function criteriaCellShell(compact: boolean | undefined, children: ReactNode) {
  const pad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  return (
    <div
      className={`min-w-0 rounded-lg border border-white/10 bg-white/[0.04] ring-1 ring-white/[0.06] ${pad}`}
    >
      {children}
    </div>
  );
}

function LifePositionGapCriteriaCell({
  rule,
  compact,
}: {
  rule: (typeof LIFE_POSITION_AXIS_GAP_RULES)[number];
  compact?: boolean;
}) {
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const rangeSize = compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg';
  const tone = lifePositionBandTone(rule.band).split(' ')[0] ?? 'text-slate-200';
  return criteriaCellShell(
    compact,
    <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
      <span className={`font-mono font-normal tabular-nums tracking-tight ${rangeSize} ${tone}`}>
        {rule.rangeLabel}
      </span>
      <span className={`font-normal text-slate-100 ${parenSize}`}>
        <span className="font-normal text-slate-500">(</span>
        {rule.label}
        <span className="font-normal text-slate-500">)</span>
      </span>
    </p>,
  );
}

function LifePositionInterpretationCriteriaGrid({ compact }: { compact?: boolean }) {
  const rules = [...LIFE_POSITION_AXIS_GAP_RULES];
  const rows: (typeof LIFE_POSITION_AXIS_GAP_RULES)[number][][] = [];
  for (let i = 0; i < rules.length; i += 2) {
    rows.push(rules.slice(i, i + 2));
  }
  const rowGap = compact ? 'gap-1.5' : 'gap-2';
  const stackGap = compact ? 'space-y-1.5' : 'space-y-2';
  return (
    <div
      className={`rounded-xl border border-white/10 bg-black/15 p-2 ring-1 ring-white/[0.06] ${stackGap}`}
    >
      {rows.map((pair, rowIndex) => (
        <div key={rowIndex} className={`grid grid-cols-2 ${rowGap}`}>
          {pair.map((rule) => (
            <LifePositionGapCriteriaCell key={rule.band} rule={rule} compact={compact} />
          ))}
        </div>
      ))}
      <p className={`${compact ? 'text-[10px]' : 'text-[11px]'} leading-snug text-slate-500`}>
        U+−U−(타인) · I+−I−(자기) 차이 % — 속마음 해석 구간과 동일
      </p>
    </div>
  );
}

function LifePositionHeroCard({
  title,
  titleNode,
  children,
  compact = false,
}: {
  title?: string;
  titleNode?: ReactNode;
  children: ReactNode;
  compact?: boolean;
}) {
  if (titleNode) {
    return (
      <ScaleGraphSideCard compact={compact} title={titleNode} titleClassName="text-slate-300">
        {children}
      </ScaleGraphSideCard>
    );
  }
  return (
    <ScaleGraphSideCard
      compact={compact}
      title={title ?? ''}
      titleClassName={HERO_CARD_TITLE[title ?? ''] ?? 'text-slate-300'}
    >
      {children}
    </ScaleGraphSideCard>
  );
}

function LifePositionMetricStrip({ row, compact }: { row: LifePositionAnalysisRow; compact?: boolean }) {
  const bandTextTone = lifePositionBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const body = compact ? 'text-xs leading-snug' : 'text-sm leading-snug';

  if (row.id === 'overall') {
    const lp = row;
    const scores = lp.okgramScores ?? [];
    return (
      <div className={`${lifePositionMetricStripShell()} ${body}`}>
        <span className="inline-flex shrink-0 flex-wrap items-baseline gap-x-1 whitespace-normal sm:whitespace-nowrap">
          <span className="text-slate-400">판정</span>
          {lp.polePairDisplay ? (
            <span className="ml-0.5 inline-flex flex-wrap items-baseline gap-x-1 font-semibold">
              <span className="text-pink-200">{lp.selfPoleLabel}</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-200">{lp.otherPoleLabel}</span>
            </span>
          ) : (
            <span className={`ml-1 font-semibold ${bandTextTone}`}>{lp.title}</span>
          )}
        </span>
        {scores.map((chip) => {
          const plus = chip.label === 'U+' || chip.label === 'I+';
          return (
            <span key={chip.label} className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className={METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className="text-slate-400">{chip.label}</span>
              <span
                className={`ml-1 font-semibold tabular-nums ${plus ? 'text-sky-200' : 'text-rose-200'}`}
              >
                {chip.score}점
              </span>
            </span>
          );
        })}
        {lp.uAxisGapDisplay != null && lp.iAxisGapDisplay != null ? (
          <>
            <span className={METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="text-slate-400">차이 타인</span>
              <span className="ml-1 font-semibold tabular-nums text-emerald-300">{lp.uAxisGapDisplay}</span>
            </span>
            <span className={METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="text-slate-400">차이 자기</span>
              <span className="ml-1 font-semibold tabular-nums text-emerald-300">{lp.iAxisGapDisplay}</span>
            </span>
          </>
        ) : null}
        <span className="ml-auto text-xs font-medium text-slate-400 sm:text-[13px]">{lp.bandLabel}</span>
      </div>
    );
  }

  return (
    <div className={`${lifePositionMetricStripShell()} ${body}`}>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-400">{row.positiveShort}</span>
        <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.positiveScore}점</span>
      </span>
      <span className={METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-400">{row.negativeShort}</span>
        <span className="ml-1 font-semibold tabular-nums text-rose-200">{row.negativeScore}점</span>
      </span>
      <span className={METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-300">차이</span>
        <span
          className={`ml-1 font-semibold tabular-nums ${
            row.band === 'notice' || row.band === 'urgent' ? 'text-rose-300' : 'text-emerald-300'
          }`}
        >
          {row.axisGapDisplay}
        </span>
      </span>
      <span className="ml-auto text-xs font-medium sm:text-[13px]">
        <span className={bandTextTone}>{row.bandLabel}</span>
      </span>
    </div>
  );
}

function LifePositionAnalysisRowView({
  row,
  index,
  detailOpen,
  onTitleActivate,
  compact = false,
}: {
  row: LifePositionAnalysisRow;
  index: number;
  detailOpen: boolean;
  onTitleActivate: () => void;
  compact?: boolean;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'px-2.5 py-2 sm:px-3' : 'px-3 py-3 sm:px-4';
  const hasWeakness = row.weaknesses.length > 0;

  return (
    <li className={`first:border-t-0 ${rowPad}`}>
      <div className={`min-w-0 ${bodyLead}`}>
        <button
          type="button"
          className={`block w-full cursor-pointer rounded-lg px-0.5 text-left outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-sky-400/40 ${
            compact ? 'py-1' : 'py-1.5'
          }`}
          aria-expanded={detailOpen}
          onClick={onTitleActivate}
        >
          <div className={`flex w-full items-start ${compact ? 'gap-2' : 'gap-2.5'}`}>
            <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
            {index === 0 ? (
              <p
                className={`min-w-0 flex-1 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
              >
                <span className="text-slate-50">{row.title}</span>
                <span className="ml-1.5 font-normal text-slate-400">{row.subtitle}</span>
                {!detailOpen ? (
                  <span className="ml-2 inline-flex align-middle">
                    <LifePositionRowDetailAffordance compact={compact} variant="inline" />
                  </span>
                ) : null}
              </p>
            ) : (
              <div className="relative min-w-0 flex-1">
                <p
                  className={`min-w-0 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
                >
                  <span className="text-slate-50">{row.title}</span>
                  <span className="ml-1.5 font-normal text-slate-400">{row.subtitle}</span>
                </p>
                {!detailOpen ? (
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <LifePositionRowDetailAffordance compact={compact} variant="overlay" />
                  </span>
                ) : null}
              </div>
            )}
          </div>
          <div className={`${compact ? 'mt-1.5' : 'mt-2'} pointer-events-none`}>
            <LifePositionMetricStrip row={row} compact={compact} />
          </div>
        </button>

        {detailOpen ? (
          <div
            className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
              compact ? 'space-y-3 px-2.5 py-2.5' : 'space-y-3.5 px-3 py-3'
            }`}
          >
            <div>
              <EgoOkReportInsightSectionLabel tone="summary">한 줄 해석</EgoOkReportInsightSectionLabel>
              <p className={`mt-1.5 ${bodyLead}`}>
                <Plus243KeyText text={row.summary} />
              </p>
            </div>
            <div className="border-t border-white/10 pt-2.5">
              <EgoOkReportInsightSectionLabel tone="strengths">장점</EgoOkReportInsightSectionLabel>
              <EgoOkReportReadableLines lines={row.strengths} compact={compact} />
            </div>
            {hasWeakness ? (
              <div className="border-t border-white/10 pt-2.5">
                <EgoOkReportInsightSectionLabel tone="caution">단점 · 주의</EgoOkReportInsightSectionLabel>
                <EgoOkReportReadableLines lines={row.weaknesses} compact={compact} />
              </div>
            ) : null}
            <div className="border-t border-white/10 pt-2.5">
              <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
              <EgoOkReportReadableLines lines={row.counselPoints} compact={compact} />
            </div>
          </div>
        ) : null}
      </div>
    </li>
  );
}

export default function EgoOkLifePositionPanel({
  report,
  compactTab = false,
}: {
  report: EgoOkReport;
  /** @deprecated 오케이 막대 제거 — 호환용 무시 */
  okBarFills?: Record<string, string>;
  compactTab?: boolean;
}) {
  const analysisRows = useMemo(() => buildLifePositionAnalysisRows(report), [report]);
  const overview = useMemo(
    () => buildLifePositionOverviewSummary(report, analysisRows),
    [report, analysisRows],
  );
  const uAxisRow = analysisRows.find((r) => r.id === 'u');
  const iAxisRow = analysisRows.find((r) => r.id === 'i');

  const uQuick = useMemo((): LifePositionAxisQuickRead | null => {
    if (!uAxisRow || uAxisRow.id !== 'u') return null;
    return {
      title: uAxisRow.title,
      positiveShort: uAxisRow.positiveShort,
      negativeShort: uAxisRow.negativeShort,
      axisGap: uAxisRow.axisGap,
      axisGapPct: uAxisRow.axisGapPct,
      axisGapDisplay: uAxisRow.axisGapDisplay,
      band: uAxisRow.band,
      bandLabel: uAxisRow.bandLabel,
    };
  }, [uAxisRow]);

  const iQuick = useMemo((): LifePositionAxisQuickRead | null => {
    if (!iAxisRow || iAxisRow.id !== 'i') return null;
    return {
      title: iAxisRow.title,
      positiveShort: iAxisRow.positiveShort,
      negativeShort: iAxisRow.negativeShort,
      axisGap: iAxisRow.axisGap,
      axisGapPct: iAxisRow.axisGapPct,
      axisGapDisplay: iAxisRow.axisGapDisplay,
      band: iAxisRow.band,
      bandLabel: iAxisRow.bandLabel,
    };
  }, [iAxisRow]);
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;
  const [openRowId, setOpenRowId] = useState<LifePositionAxisId | null>(null);
  const analysisTitleRef = useRef<HTMLDivElement>(null);

  const scrollAnalysisTitleToTop = useCallback(() => {
    scrollReportPanelElementToVisibleTop(analysisTitleRef.current);
  }, []);

  const toggleRow = useCallback((id: LifePositionAxisId) => {
    setOpenRowId((prev) => (prev === id ? null : id));
  }, []);

  const activateRow = useCallback(
    (id: LifePositionAxisId) => {
      toggleRow(id);
      scrollAnalysisTitleToTop();
    },
    [scrollAnalysisTitleToTop, toggleRow],
  );

  useEffect(() => {
    setOpenRowId(analysisRows[0]?.id ?? null);
  }, [analysisRows]);

  return (
    <div className="mx-auto w-full max-w-[753px] space-y-2">
      <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
        <div className={`flex w-full flex-col ${compactTab ? 'gap-2' : 'gap-3'}`}>
          <LifePositionHeroCard compact={compactTab} title="한눈 요약">
            <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
              {overview}
            </p>
          </LifePositionHeroCard>
          <LifePositionHeroCard
            compact={compactTab}
            titleNode={<LifePositionInterpretationCriteriaTitle compact={compactTab} />}
          >
            <LifePositionInterpretationCriteriaGrid compact={compactTab} />
          </LifePositionHeroCard>
          {uQuick && iQuick ? (
            <EgoOkLifePositionQuadrantChart
              kind={report.lifePosition.kind}
              uGap={uAxisRow?.axisGap ?? 0}
              iGap={iAxisRow?.axisGap ?? 0}
              uGapPct={uAxisRow?.axisGapPct ?? 0}
              iGapPct={iAxisRow?.axisGapPct ?? 0}
              uGapDisplay={
                uAxisRow
                  ? formatLifePositionAxisGapPctVisual(uAxisRow.axisGap, uAxisRow.axisGapPct)
                  : LIFE_POSITION_ZERO_GAP_PCT_VISUAL
              }
              iGapDisplay={
                iAxisRow
                  ? formatLifePositionAxisGapPctVisual(iAxisRow.axisGap, iAxisRow.axisGapPct)
                  : LIFE_POSITION_ZERO_GAP_PCT_VISUAL
              }
              uAxis={uQuick}
              iAxis={iQuick}
            />
          ) : null}
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="sky"
        compact={compactTab}
        className={compactTab ? 'overflow-hidden !p-2.5' : 'overflow-hidden'}
      >
        <div className={compactTab ? 'grid gap-2' : 'grid gap-5'}>
          <section className={compactTab ? 'space-y-1.5' : 'space-y-3'}>
            <div ref={analysisTitleRef}>
              <p className={`${compactTab ? 'mb-0.5' : 'mb-1'} font-semibold text-slate-100 ${titleText}`}>
                인생태도 분석
              </p>
              <EgoOkAnalysisSectionSubtitle compact={compactTab}>{LIFE_ANALYSIS_LIST_HINT}</EgoOkAnalysisSectionSubtitle>
            </div>
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {analysisRows.map((row, index) => (
                <LifePositionAnalysisRowView
                  key={row.id}
                  row={row}
                  index={index}
                  detailOpen={openRowId === row.id}
                  onTitleActivate={() => activateRow(row.id)}
                  compact={compactTab}
                />
              ))}
            </ol>
          </section>
        </div>
      </ReportInsightBlock>
    </div>
  );
}
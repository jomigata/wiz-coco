'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import EgoOkLifePositionOverviewChart from '@/components/tests/egoOk/EgoOkLifePositionOverviewChart';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  egoOkLifePositionAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  INNER_MIND_GAP_PCT_RULES,
  INNER_MIND_GAP_SIGN_CLASS,
  innerMindBandTone,
  type InnerMindGapBand,
} from '@/lib/egoOkInnerMind';
import {
  buildLifePositionAnalysisRows,
  buildLifePositionOverviewSummary,
  lifePositionRowBandTone,
  orderLifePositionAnalysisRows,
  orderLifePositionChartRows,
  type LifePositionAnalysisRow,
  type LifePositionAxisId,
} from '@/lib/egoOkLifePositionAnalysis';
import type { EgoOkReport } from '@/lib/egoOkScoring';

const CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

const ANALYSIS_LIST_HINT =
  '축 차이%가 큰 항목이 위에 오며, ① 종합 판정 다음 타인·자기 축을 순서대로 봅니다.';

const METRIC_SEP = 'mx-1.5 shrink-0 text-slate-600/90 select-none';

function EgoOkAnalysisSectionSubtitle({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <p
      className={`font-normal leading-snug text-slate-400/90 ${compact ? 'mb-1 text-[11px]' : 'mb-2 text-xs'}`}
    >
      {children}
    </p>
  );
}

function LifePositionRowDetailAffordance({ compact }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 font-medium text-slate-400 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      상세보기
      <svg
        className="h-3.5 w-3.5 shrink-0 rotate-90 text-rose-400"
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

function LifePositionSignCriteriaCell({
  sign,
  compact,
}: {
  sign: '+' | '−';
  compact?: boolean;
}) {
  const isPlus = sign === '+';
  const signTone = isPlus ? INNER_MIND_GAP_SIGN_CLASS.plus.onDark : INNER_MIND_GAP_SIGN_CLASS.minus.onDark;
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const signSize = compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl';
  const label = isPlus ? '긍정(NP·FC) 극이 더 큼' : '부정(CP·AC) 극이 더 큼';

  return criteriaCellShell(
    compact,
    <p className="flex flex-wrap items-baseline gap-x-1.5 leading-snug [word-break:keep-all]">
      <span
        className={`inline-flex w-[1.15em] shrink-0 items-center justify-center font-mono font-normal tabular-nums leading-none ${signSize} ${signTone}`}
        aria-hidden
      >
        {sign}
      </span>
      <span className={`font-normal text-slate-100 ${parenSize}`}>
        <span className="font-normal text-slate-500">(</span>
        {label}
        <span className="font-normal text-slate-500">)</span>
      </span>
    </p>,
  );
}

function lifeCriteriaPctTone(band: InnerMindGapBand): string {
  return innerMindBandTone(band).split(' ')[0] ?? 'text-slate-200';
}

function LifePositionGapCriteriaCell({
  rule,
  compact,
}: {
  rule: (typeof INNER_MIND_GAP_PCT_RULES)[number];
  compact?: boolean;
}) {
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const pctSize = compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg';
  const tone = lifeCriteriaPctTone(rule.band);
  const range = rule.rangeLabel;
  const suffixMatch = range.match(/^(.+?)\s+(이상)$/);

  return criteriaCellShell(
    compact,
    <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
      {suffixMatch ? (
        <>
          <span className={`font-mono font-normal tabular-nums tracking-tight ${pctSize} ${tone}`}>
            {suffixMatch[1]}
          </span>
          <span
            className={`ml-0.5 font-normal text-slate-300 ${compact ? 'text-[10px] sm:text-[11px]' : 'text-xs sm:text-sm'}`}
          >
            {suffixMatch[2]}
          </span>
        </>
      ) : (
        <span className={`font-mono font-normal tabular-nums tracking-tight ${pctSize} ${tone}`}>{range}</span>
      )}
      <span className={`font-normal text-slate-100 ${parenSize}`}>
        <span className="font-normal text-slate-500">(</span>
        {rule.label}
        <span className="font-normal text-slate-500">)</span>
      </span>
    </p>,
  );
}

function LifePositionInterpretationCriteriaGrid({ compact }: { compact?: boolean }) {
  const gapRules = [...INNER_MIND_GAP_PCT_RULES];
  const gapRows: (typeof INNER_MIND_GAP_PCT_RULES)[number][][] = [];
  for (let i = 0; i < gapRules.length; i += 2) {
    gapRows.push(gapRules.slice(i, i + 2));
  }
  const rowGap = compact ? 'gap-1.5' : 'gap-2';
  const stackGap = compact ? 'space-y-1.5' : 'space-y-2';

  return (
    <div
      className={`rounded-xl border border-white/10 bg-black/15 p-2 ring-1 ring-white/[0.06] ${stackGap}`}
    >
      <div className={`grid grid-cols-2 ${rowGap}`}>
        <LifePositionSignCriteriaCell sign="+" compact={compact} />
        <LifePositionSignCriteriaCell sign="−" compact={compact} />
      </div>
      {gapRows.map((pair, rowIndex) => (
        <div key={rowIndex} className={`grid grid-cols-2 ${rowGap}`}>
          {pair.map((rule) => (
            <LifePositionGapCriteriaCell key={rule.band} rule={rule} compact={compact} />
          ))}
        </div>
      ))}
      <p className={`${compact ? 'text-[10px]' : 'text-[11px]'} leading-snug text-slate-500`}>
        이고그램 · 타인 NP−CP · 자기 FC−AC (속마음과 동일 차이% 산식)
      </p>
    </div>
  );
}

function LifePositionInsightCard({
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
      titleClassName={CARD_TITLE[title ?? ''] ?? 'text-slate-300'}
    >
      {children}
    </ScaleGraphSideCard>
  );
}

function LifePositionPoleTraitList({
  traitLine,
  observationLine,
  compact = false,
}: {
  traitLine: string;
  observationLine?: string;
  compact?: boolean;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const observation = observationLine?.trim();
  return (
    <ul className={`mt-1.5 list-none space-y-1.5 ${bodyLead}`}>
      <li className="flex gap-1.5 text-slate-200">
        <span className="shrink-0 font-medium text-slate-400" aria-hidden>
          -
        </span>
        <span className="min-w-0">
          <span className="font-medium text-slate-300">특징 : </span>
          <Plus243KeyText text={traitLine} />
        </span>
      </li>
      {observation ? (
        <li className="flex gap-1.5 text-slate-200">
          <span className="shrink-0 font-medium text-slate-400" aria-hidden>
            -
          </span>
          <span className="min-w-0">
            <Plus243KeyText text={observation} />
          </span>
        </li>
      ) : null}
    </ul>
  );
}

function LifePositionCounselLine({ text, compact }: { text: string; compact?: boolean }) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  return (
    <div className={`flex gap-1.5 text-slate-200 ${bodyLead}`}>
      <span className="shrink-0 font-medium text-slate-400" aria-hidden>
        -
      </span>
      <span className="min-w-0">
        <Plus243KeyText text={text} />
      </span>
    </div>
  );
}

function LifePositionReadingSubsections({ row, compact }: { row: LifePositionAnalysisRow; compact?: boolean }) {
  const gap = compact ? 'space-y-2.5' : 'space-y-3';
  return (
    <div className={gap}>
      <div>
        <EgoOkReportInsightSectionLabel tone="strengths">긍정</EgoOkReportInsightSectionLabel>
        <LifePositionPoleTraitList
          traitLine={row.positiveBody}
          observationLine={row.positiveObservation}
          compact={compact}
        />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkReportInsightSectionLabel tone="caution">부정</EgoOkReportInsightSectionLabel>
        <LifePositionPoleTraitList
          traitLine={row.negativeBody}
          observationLine={row.negativeObservation}
          compact={compact}
        />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
        <div className={`mt-1.5 ${compact ? 'space-y-1.5' : 'space-y-2'}`}>
          {row.counselLines.map((line, index) => (
            <LifePositionCounselLine key={`${line.slice(0, 20)}-${index}`} text={line} compact={compact} />
          ))}
        </div>
      </div>
    </div>
  );
}

function lifePositionMetricStripShell(): string {
  return 'flex w-full flex-wrap items-center gap-y-0.5 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
}

function LifePositionAnalysisMetricStrip({ row, compact }: { row: LifePositionAnalysisRow; compact?: boolean }) {
  const body = compact ? 'text-xs leading-snug' : 'text-sm leading-snug';
  const bandTone = lifePositionRowBandTone(row.band).split(' ')[0] ?? 'text-slate-200';

  if (row.id === 'overall') {
    return (
      <div className={`${lifePositionMetricStripShell()} ${body}`}>
        <span className="text-slate-400">종합</span>
        <span className={`ml-1 font-semibold ${bandTone}`}>{row.title}</span>
        <span className={METRIC_SEP} aria-hidden>
          ·
        </span>
        <InnerMindGapPctLabel
          okMinusEgo={row.poleGap}
          gapPct={row.gapPct}
          tone="onDark"
          attachSignToValue
          valueClassName={`ml-1 font-semibold tabular-nums ${
            row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN ? 'text-rose-300' : 'text-emerald-300'
          }`}
        />
        <span className="ml-auto text-xs font-medium sm:text-[13px]">{row.bandLabel}</span>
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
      <InnerMindGapPctLabel
        okMinusEgo={row.poleGap}
        gapPct={row.gapPct}
        tone="onDark"
        attachSignToValue
        valueClassName={`font-semibold tabular-nums ${
          row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN ? 'text-rose-300' : 'text-emerald-300'
        }`}
      />
      <span className="ml-auto text-xs font-medium sm:text-[13px]">
        <span className={bandTone}>{row.bandLabel}</span>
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

  return (
    <li id={egoOkLifePositionAnalysisRowId(row.id)} className={`first:border-t-0 ${rowPad}`}>
      <div className={`min-w-0 ${bodyLead}`}>
        <button
          type="button"
          className={`block w-full cursor-pointer rounded-lg px-0.5 text-left outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-sky-400/40 ${
            compact ? 'py-1' : 'py-1.5'
          }`}
          aria-expanded={detailOpen}
          onClick={onTitleActivate}
        >
          <div className={`flex items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
            <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
            <div className="relative min-w-0 flex-1">
              <p
                className={`min-w-0 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
              >
                <span className="text-slate-50">{row.title}</span>
                <span className="ml-1.5 font-normal text-slate-400">{row.subtitle}</span>
              </p>
              {!detailOpen ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <LifePositionRowDetailAffordance compact={compact} />
                </span>
              ) : null}
            </div>
          </div>
          <div className={`${compact ? 'mt-1.5' : 'mt-2'} pointer-events-none`}>
            <LifePositionAnalysisMetricStrip row={row} compact={compact} />
          </div>
        </button>
        {detailOpen ? (
          <div
            className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
              compact ? 'px-2.5 py-2.5' : 'px-3 py-3'
            }`}
          >
            <LifePositionReadingSubsections row={row} compact={compact} />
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
  compactTab?: boolean;
}) {
  const rows = useMemo(() => buildLifePositionAnalysisRows(report), [report]);
  const chartRows = useMemo(() => orderLifePositionChartRows(rows), [rows]);
  const analysisRows = useMemo(() => orderLifePositionAnalysisRows(rows), [rows]);
  const overview = buildLifePositionOverviewSummary(rows, report.lifePosition.kind);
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
        <div
          className={
            compactTab
              ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
              : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
          }
        >
          <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 lg:mx-0 lg:shrink-0">
            <EgoOkLifePositionOverviewChart rows={chartRows} />
          </div>
          <div className={`flex min-w-0 w-full flex-1 flex-col ${compactTab ? 'gap-2' : 'gap-2.5'}`}>
            <LifePositionInsightCard compact={compactTab} title="한눈 요약">
              <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                <Plus243KeyText text={overview} />
              </p>
            </LifePositionInsightCard>
            <LifePositionInsightCard
              compact={compactTab}
              titleNode={<LifePositionInterpretationCriteriaTitle compact={compactTab} />}
            >
              <LifePositionInterpretationCriteriaGrid compact={compactTab} />
            </LifePositionInsightCard>
          </div>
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
              <EgoOkAnalysisSectionSubtitle compact={compactTab}>{ANALYSIS_LIST_HINT}</EgoOkAnalysisSectionSubtitle>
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
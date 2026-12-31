'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { EgoOkCounselPointSectionHeading } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  egoOkInnerMindAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import EgoOkInnerMindOverviewChart from '@/components/tests/egoOk/EgoOkInnerMindOverviewChart';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import {
  INNER_MIND_CRITERIA_PCT_RANGE_CLASS,
  innerMindGapValueTextClass,
} from '@/lib/egoOkInnerMind';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindAtAGlanceSections,
  innerMindBandTone,
  type InnerMindGapBand,
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  INNER_MIND_GAP_PCT_RULES,
  type InnerMindAnalysisRow,
  type InnerMindPair,
} from '@/lib/egoOkInnerMind';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
  EgoOkReportReadableLines,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { ClientSelfHelpTherapyTealSection } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import { EgoOkReportAtAGlanceBlock } from '@/components/tests/egoOk/EgoOkReportAtAGlanceBlock';
import { EgoOkReportBlockPrintProvider } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';
import {
  EgoOkReportPrintBottomPadding,
  EgoOkReportPrintExecuteBar,
} from '@/components/tests/egoOk/EgoOkReportPrintExecuteBar';
import {
  EgoOkReportPrintableOverlay,
  EgoOkReportPrintableSection,
} from '@/components/tests/egoOk/EgoOkReportPrintableSection';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { buildInnerMindRowClientTherapyExample } from '@/lib/egoOkSelfHelpTherapySupplementary';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

const INNER_MIND_ANALYSIS_LIST_HINT =
  '겉과 속의 차이가 큰 자아가 위부터 나옵니다. ①번일수록 먼저 상담하면 좋습니다. (A 자아는 비교 없음)';

function EgoOkAnalysisSectionSubtitle({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <p
      className={`font-normal leading-snug text-slate-400/90 ${compact ? 'mb-1 text-[11px]' : 'mb-2 text-xs'}`}
    >
      {children}
    </p>
  );
}

const INNER_MIND_PAIR_LINK_CLASS =
  'mx-1.5 shrink-0 text-sm font-normal text-slate-400 sm:mx-2 sm:text-base';

const INNER_MIND_METRIC_SEP = 'mx-1.5 shrink-0 text-slate-600/90 select-none';

/** 부정성 탭 metric strip과 동일 셸 */
function innerMindMetricStripShell(_band: InnerMindGapBand): string {
  return 'flex w-full flex-wrap items-center gap-y-0.5 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
}

function InnerMindRowDetailAffordance({ compact }: { compact?: boolean }) {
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

function InnerMindInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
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

function innerMindCriteriaCellShell(compact: boolean | undefined, children: ReactNode) {
  const pad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  return (
    <div
      className={`min-w-0 rounded-lg border border-white/10 bg-white/[0.04] ring-1 ring-white/[0.06] ${pad}`}
    >
      {children}
    </div>
  );
}

function InnerMindSignCriteriaRelation({
  sign,
  compact,
}: {
  sign: '+' | '−';
  compact?: boolean;
}) {
  const body = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const pctClass = `shrink-0 font-mono font-semibold tabular-nums text-slate-300 ${body}`;
  const parenClass = 'font-normal text-slate-500';
  const innerClass = 'font-semibold text-orange-400';
  const outerClass = 'font-semibold text-sky-400';
  const opClass = `inline-flex shrink-0 items-center font-mono text-sm font-black text-white/95 sm:text-base ${
    compact ? 'px-0.5' : 'px-1'
  }`;

  const isPlus = sign === '+';
  const threshold = isPlus ? '0% 이상' : '0% 미만';
  const op = isPlus ? '>' : '<';

  return (
    <span className={`inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-snug ${body}`}>
      <span className={pctClass}>{threshold}</span>
      <span className={parenClass}>(</span>
      <span className={innerClass}>속마음</span>
      <span className={opClass} aria-label={isPlus ? '보다 큼' : '보다 작음'}>
        {op}
      </span>
      <span className={outerClass}>겉모습</span>
      <span className={parenClass}>)</span>
    </span>
  );
}

function InnerMindSignCriteriaCell({
  sign,
  compact,
}: {
  sign: '+' | '−';
  compact?: boolean;
}) {
  const isPlus = sign === '+';
  const signSize = compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[1.65rem]';
  const signPctSize = compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm';
  const signTone = isPlus ? 'text-orange-500' : 'text-sky-500';

  return innerMindCriteriaCellShell(
    compact,
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 leading-snug [word-break:keep-all]">
      <span className="inline-flex shrink-0 items-baseline gap-px">
        <span
          className={`font-mono font-black tabular-nums leading-none ${signSize} ${signTone}`}
          aria-hidden
        >
          {sign}
        </span>
        <span className={`font-medium tabular-nums leading-none text-slate-400 ${signPctSize}`}>(%)</span>
      </span>
      <InnerMindSignCriteriaRelation sign={sign} compact={compact} />
    </p>,
  );
}

function InnerMindGapCriteriaCell({
  rule,
  compact,
}: {
  rule: (typeof INNER_MIND_GAP_PCT_RULES)[number];
  compact?: boolean;
}) {
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const pctSize = compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg';
  const pctTone = INNER_MIND_CRITERIA_PCT_RANGE_CLASS;
  const bandTone = innerMindBandTone(rule.band).split(' ')[0] ?? 'text-slate-200';
  const range = rule.rangeLabel;
  const suffixMatch = range.match(/^(.+?)\s+(이상)$/);

  return innerMindCriteriaCellShell(
    compact,
    <p className="flex w-full flex-wrap items-baseline justify-center gap-x-1 text-center leading-snug [word-break:keep-all]">
      {suffixMatch ? (
        <>
          <span
            className={`shrink-0 whitespace-nowrap font-mono font-normal tabular-nums tracking-tight ${pctSize} ${pctTone}`}
          >
            {suffixMatch[1]}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap font-normal text-slate-300 ${compact ? 'text-[10px] sm:text-[11px]' : 'text-xs sm:text-sm'}`}
          >
            {suffixMatch[2]}
          </span>
        </>
      ) : (
        <span
          className={`shrink-0 whitespace-nowrap font-mono font-normal tabular-nums tracking-tight ${pctSize} ${pctTone}`}
        >
          {range}
        </span>
      )}
      <span className={`shrink-0 whitespace-nowrap font-semibold ${parenSize} ${bandTone}`}>
        <span className="font-normal text-slate-500">(</span>
        {rule.label}
        <span className="font-normal text-slate-500">)</span>
      </span>
    </p>,
  );
}

/** 해석 기준 — +/− 1행, 차이% 구간 2행×2열 (부정성 카드와 동일 3행 구조) */
function InnerMindInterpretationCriteriaGrid({ compact }: { compact?: boolean }) {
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
        <InnerMindSignCriteriaCell sign="+" compact={compact} />
        <InnerMindSignCriteriaCell sign="−" compact={compact} />
      </div>
      {gapRows.map((pair, rowIndex) => (
        <div key={rowIndex} className={`grid grid-cols-2 ${rowGap}`}>
          {pair.map((rule) => (
            <InnerMindGapCriteriaCell key={rule.band} rule={rule} compact={compact} />
          ))}
        </div>
      ))}
    </div>
  );
}

function InnerMindAtAGlanceBlock({
  rows,
  compact,
}: {
  rows: InnerMindAnalysisRow[];
  compact?: boolean;
}) {
  const sections = useMemo(() => buildInnerMindAtAGlanceSections(rows), [rows]);
  return <EgoOkReportAtAGlanceBlock sections={sections} compact={compact} signalsMode="innerMind" />;
}

function InnerMindHeroCard({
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

function InnerMindAnalysisRow({
  row,
  index,
  detailOpen,
  onTitleActivate,
  compact = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  detailOpen: boolean;
  onTitleActivate: () => void;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'aligned';
  const bandTextTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'px-2.5 py-2 sm:px-3' : 'px-3 py-3 sm:px-4';
  const clientSelfHelpExample = useMemo(
    () => buildInnerMindRowClientTherapyExample(row),
    [row],
  );
  const printSubtitle = `겉 ${row.egoShort} ↔ 속 ${row.okShort} · ${row.egoLabel}`;
  const printTitlePrefix = `속마음 — ${row.egoShort}`;

  return (
    <li
      id={egoOkInnerMindAnalysisRowId(row.egoId as EgoScaleId)}
      className={`first:border-t-0 ${rowPad}`}
    >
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
                <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-slate-50">{row.egoShort}</span>
                  <span className="font-normal text-slate-400">{row.egoLabel}</span>
                </span>
                <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
                  ↔
                </span>
                <span className="font-normal text-slate-300">{row.okShort}</span>
              </p>
              {!detailOpen ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <InnerMindRowDetailAffordance compact={compact} />
                </span>
              ) : null}
            </div>
          </div>
          <div className={`${compact ? 'mt-1.5' : 'mt-2'} pointer-events-none`}>
            <div
              className={`${innerMindMetricStripShell(row.band)} ${compact ? 'text-xs leading-snug' : 'text-sm leading-snug'}`}
            >
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-400">겉({row.egoShort})</span>
                <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
              </span>
              <span className={INNER_MIND_METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-400">속({row.okShort})</span>
                <span className="ml-1 font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
              </span>
              <span className={INNER_MIND_METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-300">차이(</span>
                <InnerMindGapPctLabel
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onDark"
                  attachSignToValue
                  className="inline-grid grid-cols-[1ch_auto] items-center gap-x-2"
                  valueClassName={`font-semibold tabular-nums ${innerMindGapValueTextClass(row.okMinusEgo, 'onDark')}`}
                />
                <span className="text-slate-300">)</span>
              </span>
              <span className="ml-auto inline-flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-0.5 pl-2">
                <span className={`text-xs font-medium sm:text-[13px] ${bandTextTone}`}>{row.bandLabel}</span>
              </span>
            </div>
          </div>
        </button>

        <div
          className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'space-y-3 px-2.5 py-2.5' : 'space-y-3.5 px-3 py-3'
          } ${detailOpen ? '' : 'hidden'}`}
          {...(!detailOpen ? { 'data-ego-ok-print-collapsed-fallback': true } : {})}
          aria-hidden={!detailOpen}
        >
          <EgoOkReportPrintableSection
            blockId={`inner-mind-${row.egoId}-summary`}
            compact={compact}
            printTitle={`${printTitlePrefix} · 한 줄 해석`}
            printSubtitle={printSubtitle}
            heading={<EgoOkReportInsightSectionLabel tone="summary">한 줄 해석</EgoOkReportInsightSectionLabel>}
          >
            <p className={bodyLead}>
              <Plus243KeyText text={row.summary} />
            </p>
          </EgoOkReportPrintableSection>
          {needsCare ? (
            <>
              <EgoOkReportPrintableSection
                blockId={`inner-mind-${row.egoId}-signals`}
                compact={compact}
                className="border-t border-white/10 pt-2.5"
                printTitle={`${printTitlePrefix} · 주의 신호`}
                printSubtitle={printSubtitle}
                heading={
                  <EgoOkReportInsightSectionLabel tone="caution">주의 신호</EgoOkReportInsightSectionLabel>
                }
              >
                <EgoOkReportReadableLines lines={row.watchSignals} compact={compact} className="mt-0" />
              </EgoOkReportPrintableSection>
              <EgoOkReportPrintableSection
                blockId={`inner-mind-${row.egoId}-counsel`}
                compact={compact}
                className="border-t border-white/10 pt-2.5"
                printTitle={`${printTitlePrefix} · 상담 포인트`}
                printSubtitle={printSubtitle}
                heading={
                  <EgoOkCounselPointSectionHeading scaleId={row.egoId as EgoScaleId} compact={compact} />
                }
              >
                <EgoOkReportReadableLines lines={row.counselPoints} compact={compact} className="mt-0" />
              </EgoOkReportPrintableSection>
            </>
          ) : (
            <EgoOkReportPrintableSection
              blockId={`inner-mind-${row.egoId}-counsel`}
              compact={compact}
              className="border-t border-white/10 pt-2.5"
              printTitle={`${printTitlePrefix} · 상담 포인트`}
              printSubtitle={printSubtitle}
              heading={
                <EgoOkCounselPointSectionHeading scaleId={row.egoId as EgoScaleId} compact={compact} />
              }
            >
              <p className={bodyLead}>
                <Plus243KeyText text={row.counselPoints[0]} />
              </p>
            </EgoOkReportPrintableSection>
          )}
          <div className="border-t border-white/10 pt-2.5">
            <ClientSelfHelpTherapyTealSection
              examples={[clientSelfHelpExample]}
              layout="single"
              className="!mt-0"
              blockPrint={{
                id: `inner-mind-${row.egoId}-self-help`,
                title: `${printTitlePrefix} · 내담자 자율치료`,
                subtitle: printSubtitle,
              }}
              therapyPrintScopeId={`inner-mind-${row.egoId}-therapy`}
              therapyPrintTitlePrefix={printTitlePrefix}
            />
          </div>
        </div>
      </div>
    </li>
  );
}

const INNER_MIND_PAIR_ORDER: EgoScaleId[] = ['CP', 'NP', 'FC', 'AC'];

function orderInnerMindChartRowsByPattern(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.egoId, row]));
  return EGO_SCALE_PATTERN_ORDER.flatMap((id) =>
    INNER_MIND_PAIR_ORDER.includes(id as EgoScaleId) && byId[id] ? [byId[id]!] : [],
  );
}

/** 속마음 분석 목록 — 차이 % 높은 쌍이 위 */
function orderInnerMindRowsByGapPct(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  const rank = Object.fromEntries(INNER_MIND_PAIR_ORDER.map((id, index) => [id, index]));
  return [...rows].sort((a, b) => {
    if (b.gapPct !== a.gapPct) return b.gapPct - a.gapPct;
    return (rank[a.egoId] ?? 0) - (rank[b.egoId] ?? 0);
  });
}

export default function EgoOkInnerMindPanel({
  pairs,
  compactTab = false,
  defaultOpenEgoId = null,
  embedMode = false,
}: {
  pairs: InnerMindPair[];
  compactTab?: boolean;
  /** 상담 순서 등 인라인 펼침 시 해당 자아 행 열기 */
  defaultOpenEgoId?: EgoScaleId | null;
  /** 탭 이동 없이 임베드 — 첫 행 자동 열기·스크롤 억제 */
  embedMode?: boolean;
}) {
  const rows = useMemo(() => buildInnerMindAnalysisRows(pairs), [pairs]);
  const chartRows = useMemo(() => orderInnerMindChartRowsByPattern(rows), [rows]);
  const analysisRows = useMemo(() => orderInnerMindRowsByGapPct(rows), [rows]);
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;
  const [openEgoId, setOpenEgoId] = useState<EgoScaleId | null>(defaultOpenEgoId);
  const analysisTitleRef = useRef<HTMLDivElement>(null);
  const tabNav = useEgoOkReportTabNav();
  const openedFromDetailLinkRef = useRef(false);

  const scrollAnalysisTitleToTop = useCallback(() => {
    scrollReportPanelElementToVisibleTop(analysisTitleRef.current);
  }, []);

  const toggleEgoDetail = useCallback((id: EgoScaleId) => {
    setOpenEgoId((prev) => (prev === id ? null : id));
  }, []);

  const activateEgoFromTitle = useCallback(
    (id: EgoScaleId) => {
      toggleEgoDetail(id);
      scrollAnalysisTitleToTop();
    },
    [scrollAnalysisTitleToTop, toggleEgoDetail],
  );

  useLayoutEffect(() => {
    if (embedMode) return;
    const focus = tabNav?.analysisDetailFocus;
    if (focus?.tab !== 'inner') return;
    openedFromDetailLinkRef.current = true;
    setOpenEgoId(focus.egoId);
    tabNav?.clearAnalysisDetailFocus('inner');
    requestAnimationFrame(() => {
      scrollAnalysisTitleToTop();
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(
          document.getElementById(egoOkInnerMindAnalysisRowId(focus.egoId)),
        );
      });
    });
  }, [embedMode, tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (embedMode) return;
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(analysisRows[0]?.egoId ?? null);
  }, [analysisRows, embedMode]);

  return (
    <EgoOkReportBlockPrintProvider reportLabel="속마음">
      <EgoOkReportPrintBottomPadding className="mx-auto w-full max-w-[753px] space-y-2">
      <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
        <div className={compactTab ? 'space-y-2' : 'space-y-3'}>
          <EgoOkReportPrintableOverlay
            blockId="inner-mind-glance"
            compact={compactTab}
            printTitle="속마음 — 한눈 요약"
            printSubtitle="겉·속 차이 개요"
          >
            <InnerMindAtAGlanceBlock rows={rows} compact={compactTab} />
          </EgoOkReportPrintableOverlay>
          <div
            className={
              compactTab
                ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
            }
          >
            <EgoOkReportPrintableOverlay
              blockId="inner-mind-chart"
              compact={compactTab}
              preserveChartColors
              className="relative z-0 mx-auto w-[16.75rem] max-w-full shrink-0 overflow-visible lg:mx-0 lg:shrink-0"
              printTitle="속마음 — 겉·속 차이 차트"
            >
              <div className="flex w-full flex-col items-stretch gap-2">
                <EgoOkInnerMindOverviewChart rows={chartRows} />
              </div>
            </EgoOkReportPrintableOverlay>
            <div className="flex min-w-0 w-full flex-1 flex-col">
              <EgoOkReportPrintableOverlay
                blockId="inner-mind-criteria"
                compact={compactTab}
                printTitle="속마음 — 해석 기준"
                printSubtitle="차이 % 구간"
              >
                <InnerMindHeroCard
                  compact={compactTab}
                  titleNode={<InnerMindInterpretationCriteriaTitle compact={compactTab} />}
                >
                  <InnerMindInterpretationCriteriaGrid compact={compactTab} />
                </InnerMindHeroCard>
              </EgoOkReportPrintableOverlay>
            </div>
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
                속마음 분석
              </p>
              <EgoOkAnalysisSectionSubtitle compact={compactTab}>
                {INNER_MIND_ANALYSIS_LIST_HINT}
              </EgoOkAnalysisSectionSubtitle>
            </div>
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {analysisRows.map((row, index) => (
                <InnerMindAnalysisRow
                  key={row.egoId}
                  row={row}
                  index={index}
                  detailOpen={openEgoId === row.egoId}
                  onTitleActivate={() => activateEgoFromTitle(row.egoId as EgoScaleId)}
                  compact={compactTab}
                />
              ))}
            </ol>
          </section>
        </div>
      </ReportInsightBlock>
      </EgoOkReportPrintBottomPadding>
      <EgoOkReportPrintExecuteBar />
    </EgoOkReportBlockPrintProvider>
  );
}
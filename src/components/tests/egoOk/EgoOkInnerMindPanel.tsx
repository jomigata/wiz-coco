'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { EgoOkAnalysisSingleEgoTitleRow } from '@/components/tests/egoOk/EgoOkAnalysisSingleEgoTitleRow';
import { InnerMindCounselMetricChartBlock } from '@/components/tests/egoOk/EgoOkAnalysisRowCounselMetricBlocks';
import { InnerMindCounselSentence } from '@/components/tests/egoOk/EgoOkScaleCounselPointMetrics';
import { EgoOkCounselPointSectionHeading } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  egoOkInnerMindAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import EgoOkInnerMindOverviewChart from '@/components/tests/egoOk/EgoOkInnerMindOverviewChart';
import {
  InnerMindGapDifferenceParen,
} from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { INNER_MIND_CRITERIA_PCT_RANGE_CLASS } from '@/lib/egoOkInnerMind';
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
import { EgoOkReportAtAGlanceBlock } from '@/components/tests/egoOk/EgoOkReportAtAGlanceBlock';
import { ClientSelfHelpTherapyTealSection } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import { EgoOkReportPrintImmediateButton } from '@/components/tests/egoOk/EgoOkReportPrintImmediateButton';
import { EgoOkReportPrintableRoot } from '@/components/tests/egoOk/EgoOkReportPrintableSection';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';
import { useEgoOkReportPrintTabLabel } from '@/components/tests/egoOk/useEgoOkReportPrintTabLabel';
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
  return 'flex w-full flex-wrap items-center gap-y-1 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
}

const INNER_MIND_BAND_LABEL_CLASS = 'text-xs font-medium sm:text-[13px]';
/** 구간 라벨 열 — 행마다 우측 정렬 맞춤 */
const INNER_MIND_BAND_LABEL_COL_CLASS = 'min-w-[5.75rem] shrink-0 text-right';

export function innerMindAnalysisRowPrintBlockId(egoId: EgoScaleId): string {
  return `inner-mind-${egoId}-row`;
}

function InnerMindRowDetailAffordance({
  open,
  compact = false,
}: {
  open: boolean;
  compact?: boolean;
}) {
  const textSize = compact ? 'text-[11px]' : 'text-xs';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-normal text-slate-400 ${textSize} ${
        open ? 'border-sky-400/40 bg-sky-950/40' : 'border-white/15 bg-white/[0.04]'
      }`}
      aria-hidden
    >
      상세보기
      <EgoOkReportNavTriangle
        direction={open ? 'up' : 'down'}
        className="text-slate-400"
        sizeClass={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}
      />
    </span>
  );
}

function InnerMindInterpretationCriteriaTitle({
  compact,
  titleTrailing,
}: {
  compact?: boolean;
  titleTrailing?: ReactNode;
}) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="flex w-full min-w-0 items-center justify-between gap-2">
      <span className="inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
        <span className={`${main} font-semibold text-slate-300`}>해석 기준</span>
        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-sky-200/90 ring-1 ring-white/10 ${badge}`}
        >
          차이 %
        </span>
      </span>
      {titleTrailing ? <span className="shrink-0">{titleTrailing}</span> : null}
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
  titleTrailing,
}: {
  rows: InnerMindAnalysisRow[];
  compact?: boolean;
  titleTrailing?: ReactNode;
}) {
  const sections = useMemo(() => buildInnerMindAtAGlanceSections(rows), [rows]);
  return (
    <EgoOkReportAtAGlanceBlock
      sections={sections}
      compact={compact}
      signalsMode="innerMind"
      titleTrailing={titleTrailing}
    />
  );
}

/** 화면에서는 숨기고 인쇄 클론에서만 타이틀·점수 노출 */
function InnerMindPrintOnlyOnPaper({
  children,
  redundantInBundle = false,
}: {
  children: ReactNode;
  /** 묶음 인쇄 시 직전 블록과 같은 자아 헤더 중복 제거 */
  redundantInBundle?: boolean;
}) {
  return (
    <div
      className="hidden"
      data-ego-ok-print-only
      aria-hidden
      {...(redundantInBundle ? { 'data-ego-ok-print-redundant-in-bundle': 'true' } : {})}
    >
      {children}
    </div>
  );
}

function InnerMindAnalysisRowPrintMetrics({
  row,
  compact = false,
  layout = 'strip',
}: {
  row: InnerMindAnalysisRow;
  compact?: boolean;
  layout?: 'strip' | 'inline';
}) {
  const bandTextTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const textSize = compact ? 'text-xs leading-snug' : 'text-sm leading-snug';
  const scoreLine = (
    <>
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
      <InnerMindGapDifferenceParen
        okMinusEgo={row.okMinusEgo}
        gapPct={row.gapPct}
        tone="onDark"
      />
      <span className="ml-auto inline-flex shrink-0 items-center gap-2 pl-2">
        <span className={`${INNER_MIND_BAND_LABEL_COL_CLASS} ${INNER_MIND_BAND_LABEL_CLASS} ${bandTextTone}`}>
          {row.bandLabel}
        </span>
      </span>
    </>
  );

  if (layout === 'inline') {
    return (
      <span
        className={`inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 font-normal normal-case tracking-normal ${textSize}`}
        data-ego-ok-print-section-label-sub
        data-ego-ok-print-keep-color
      >
        {scoreLine}
      </span>
    );
  }

  return (
    <div className={`${innerMindMetricStripShell(row.band)} ${textSize}`}>{scoreLine}</div>
  );
}

/** 인쇄물 상단 — 자아 타이틀(한 줄) */
function InnerMindAnalysisRowPrintTitleLine({
  row,
  index,
  compact = false,
  hideOrdinalBadge = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  compact?: boolean;
  hideOrdinalBadge?: boolean;
}) {
  return (
    <p
      className={`font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
    >
      {!hideOrdinalBadge ? (
        <span className="mr-2 inline-flex align-middle">
          <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
        </span>
      ) : null}
      <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-slate-50">{row.egoShort}</span>
        <span className="font-normal text-slate-400">{row.egoLabel}</span>
      </span>
      <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
        ↔
      </span>
      <span className="font-normal text-slate-300">{row.okShort}</span>
    </p>
  );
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
  onOpenDetailIfClosed,
  compact = false,
  hideOrdinalBadge = false,
  hideDetailToggle = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  detailOpen: boolean;
  onTitleActivate: () => void;
  onOpenDetailIfClosed: () => void;
  compact?: boolean;
  hideOrdinalBadge?: boolean;
  /** 요약 상세보기 단일 자아 — 우측 접기·상세보기 토글 숨김 */
  hideDetailToggle?: boolean;
}) {
  const needsCare = row.band !== 'aligned';
  const bandTextTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'px-2.5 py-2 sm:px-3' : 'px-3 py-3 sm:px-4';
  const clientSelfHelpExample = useMemo(
    () => buildInnerMindRowClientTherapyExample(row),
    [row],
  );
  /** 인쇄 섹션 제목 — 화면 자아 행(번호·겉·속 쌍)과 동일 */
  const rowPrintSectionTitle = `${index + 1} ${row.egoShort} ${row.egoLabel} ↔ ${row.okShort}`;
  const insightsBlockId = `inner-mind-${row.egoId}-insights`;
  const selfHelpPrintBlockId = `inner-mind-${row.egoId}-self-help`;
  const rowPrintBlockId = innerMindAnalysisRowPrintBlockId(row.egoId as EgoScaleId);
  const rowDetailBundleRef = useRef<HTMLDivElement>(null);
  const registerBlock = useEgoOkReportBlockPrintOptional()?.registerBlock;
  const unregisterBlock = useEgoOkReportBlockPrintOptional()?.unregisterBlock;
  const registerParentChildren = useEgoOkReportBlockPrintOptional()?.registerParentChildren;
  const unregisterParentChildren = useEgoOkReportBlockPrintOptional()?.unregisterParentChildren;

  useLayoutEffect(() => {
    if (!registerBlock || !unregisterBlock || !registerParentChildren || !unregisterParentChildren) {
      return;
    }
    registerBlock({
      id: rowPrintBlockId,
      title: rowPrintSectionTitle,
      getRoot: () => rowDetailBundleRef.current,
    });
    registerParentChildren(rowPrintBlockId, [insightsBlockId, selfHelpPrintBlockId]);
    return () => {
      unregisterParentChildren(rowPrintBlockId);
      unregisterBlock(rowPrintBlockId);
    };
  }, [
    insightsBlockId,
    registerBlock,
    registerParentChildren,
    rowPrintBlockId,
    rowPrintSectionTitle,
    selfHelpPrintBlockId,
    unregisterBlock,
    unregisterParentChildren,
  ]);
  /** 인쇄 — 「내담자 자율치료」 바로 아래(번호·자아명·겉/속·차이) */
  const printSectionBelowLabel = useMemo(
    () => (
      <div
        className={`mb-3 border-b border-white/15 pb-3 ${compact ? 'space-y-1.5' : 'space-y-2'}`}
        data-ego-ok-print-row-header-below-section
        data-ego-ok-print-keep-color
      >
        <InnerMindAnalysisRowPrintTitleLine
          row={row}
          index={index}
          compact={compact}
          hideOrdinalBadge={hideOrdinalBadge}
        />
        <InnerMindAnalysisRowPrintMetrics row={row} compact={compact} layout="strip" />
      </div>
    ),
    [compact, hideOrdinalBadge, index, row],
  );

  const activateTitleFromKeyboard = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onTitleActivate();
    }
  };

  const insightSections = (
    <>
      <section>
        <EgoOkReportInsightSectionLabel tone="summary">한 줄 해석</EgoOkReportInsightSectionLabel>
        <p className={`${bodyLead} mt-1.5`}>
          <Plus243KeyText text={row.summary} />
        </p>
      </section>
      {needsCare ? (
        <>
          <section className="border-t border-white/10 pt-2.5">
            <EgoOkReportInsightSectionLabel tone="caution">주의 신호</EgoOkReportInsightSectionLabel>
            <EgoOkReportReadableLines lines={row.watchSignals} compact={compact} className="mt-1.5" />
          </section>
          <section className="border-t border-white/10 pt-2.5">
            <EgoOkCounselPointSectionHeading
              scaleId={row.egoId as EgoScaleId}
              compact={compact}
              hideReturnLink
            />
            <EgoOkReportReadableLines lines={row.counselPoints} compact={compact} className="mt-1.5" />
            <div
              className={
                compact ? 'mt-3 border-t border-white/10 pt-3' : 'mt-4 border-t border-white/10 pt-4'
              }
            >
              <InnerMindCounselMetricChartBlock
                row={row}
                index={index}
                compact={compact}
                scaleReturnInHeader
                sentence={<InnerMindCounselSentence row={row} />}
              />
            </div>
          </section>
        </>
      ) : (
        <section className="border-t border-white/10 pt-2.5">
          <EgoOkCounselPointSectionHeading
            scaleId={row.egoId as EgoScaleId}
            compact={compact}
            hideReturnLink
          />
          <p className={`${bodyLead} mt-1.5`}>
            <Plus243KeyText text={row.counselPoints[0]} />
          </p>
          <div
            className={
              compact ? 'mt-3 border-t border-white/10 pt-3' : 'mt-4 border-t border-white/10 pt-4'
            }
          >
            <InnerMindCounselMetricChartBlock
              row={row}
              index={index}
              compact={compact}
              scaleReturnInHeader
              sentence={<InnerMindCounselSentence row={row} />}
            />
          </div>
        </section>
      )}
    </>
  );

  return (
    <li
      id={egoOkInnerMindAnalysisRowId(row.egoId as EgoScaleId)}
      className={`first:border-t-0 ${rowPad} ${
        detailOpen ? 'rounded-xl border border-sky-400/35 bg-sky-950/10 ring-1 ring-sky-400/20' : ''
      }`}
    >
      <div className={`min-w-0 ${bodyLead}`}>
        <div
          className={`grid grid-cols-1 items-center rounded-lg px-0.5 ${compact ? 'gap-x-2 gap-y-1 py-1' : 'gap-x-2.5 gap-y-1.5 py-1.5'}`}
        >
            <div
              className={`col-start-1 row-start-1 min-w-0 rounded-md text-left ${
                hideDetailToggle
                  ? ''
                  : 'cursor-pointer outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-sky-400/40'
              }`}
              role={hideDetailToggle ? undefined : 'presentation'}
              tabIndex={hideDetailToggle ? undefined : 0}
              aria-expanded={hideDetailToggle ? undefined : detailOpen}
              onClick={hideDetailToggle ? undefined : onTitleActivate}
              onKeyDown={hideDetailToggle ? undefined : activateTitleFromKeyboard}
            >
              <span className={`flex min-w-0 items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
                {!hideOrdinalBadge ? (
                  <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
                ) : null}
                <span
                  className={`min-w-0 flex-1 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
                >
                  <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-slate-50">{row.egoShort}</span>
                    <span className="font-normal text-slate-400">{row.egoLabel}</span>
                  </span>
                  <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
                    ↔
                  </span>
                  <span className="font-normal text-slate-300">{row.okShort}</span>
                </span>
                {!hideDetailToggle ? (
                  <span
                    className="inline-flex shrink-0 items-center gap-2"
                    data-ego-ok-no-print
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="cursor-pointer rounded-md outline-none ring-offset-2 ring-offset-slate-950 focus-visible:ring-2 focus-visible:ring-sky-400/40"
                      aria-expanded={detailOpen}
                      aria-label={detailOpen ? '상세보기 닫기' : '상세보기 열기'}
                      onClick={(event) => {
                        event.stopPropagation();
                        onTitleActivate();
                      }}
                    >
                      <InnerMindRowDetailAffordance open={detailOpen} compact={compact} />
                    </button>
                    {detailOpen ? (
                      <EgoOkReportPrintImmediateButton
                        mode="block"
                        blockId={rowPrintBlockId}
                        compact={compact}
                        ariaLabel={`${row.egoShort} 속마음 분석 인쇄`}
                      />
                    ) : null}
                  </span>
                ) : detailOpen ? (
                  <EgoOkReportPrintImmediateButton
                    mode="block"
                    blockId={rowPrintBlockId}
                    compact={compact}
                    ariaLabel={`${row.egoShort} 속마음 분석 인쇄`}
                  />
                ) : null}
              </span>
            </div>
            <div
              className={`col-start-1 row-start-2 min-w-0 rounded-md text-left ${compact ? 'mt-0' : 'mt-0.5'} ${
                hideDetailToggle
                  ? ''
                  : 'cursor-pointer outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-sky-400/40'
              }`}
              role={hideDetailToggle ? undefined : 'presentation'}
              tabIndex={hideDetailToggle ? undefined : 0}
              aria-expanded={hideDetailToggle ? undefined : detailOpen}
              onClick={hideDetailToggle ? undefined : onTitleActivate}
              onKeyDown={hideDetailToggle ? undefined : activateTitleFromKeyboard}
            >
              <span
                className={`block ${innerMindMetricStripShell(row.band)} ${compact ? 'text-xs leading-snug' : 'text-sm leading-snug'}`}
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
                <InnerMindGapDifferenceParen
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onDark"
                />
                <span className="ml-auto inline-flex shrink-0 items-center justify-end pl-2">
                  <span
                    className={`${INNER_MIND_BAND_LABEL_COL_CLASS} ${INNER_MIND_BAND_LABEL_CLASS} ${bandTextTone}`}
                  >
                    {row.bandLabel}
                  </span>
                </span>
              </span>
            </div>
          </div>

        <div
          ref={rowDetailBundleRef}
          className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'space-y-3 px-2.5 py-2.5' : 'space-y-3.5 px-3 py-3'
          } ${detailOpen ? '' : 'hidden'}`}
          {...(!detailOpen ? { 'data-ego-ok-print-collapsed-fallback': true } : {})}
          aria-hidden={!detailOpen}
        >
          <EgoOkReportPrintableRoot
            blockId={insightsBlockId}
            printTitle={rowPrintSectionTitle}
            className="min-w-0"
          >
            {insightSections}
          </EgoOkReportPrintableRoot>
          <div className="border-t border-white/10 pt-2.5">
            <ClientSelfHelpTherapyTealSection
              examples={[clientSelfHelpExample]}
              layout="single"
              className="!mt-0"
              guideToggleLabels={{ open: '실천예제 보기', close: '실천예제 닫기' }}
              printSectionBelowLabel={printSectionBelowLabel}
              blockPrint={{
                id: selfHelpPrintBlockId,
                title: rowPrintSectionTitle,
                omitSectionHeadingInBundle: true,
                documentHeadingSuffix: '내담자 자율치료',
              }}
              therapyPrintScopeId={`inner-mind-${row.egoId}-therapy`}
              therapyPrintTitlePrefix={rowPrintSectionTitle}
              selfHelpPrintBlockId={selfHelpPrintBlockId}
              onSelfHelpPrintBefore={() => {
                if (!detailOpen) onOpenDetailIfClosed();
              }}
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
  const printCtx = useEgoOkReportBlockPrintOptional();
  const openedFromDetailLinkRef = useRef(false);
  const analysisListRowPrintIds = useMemo(
    () => analysisRows.map((row) => innerMindAnalysisRowPrintBlockId(row.egoId as EgoScaleId)),
    [analysisRows],
  );
  const printAllAnalysisListRows = useCallback(() => {
    if (!printCtx || analysisListRowPrintIds.length === 0) return;
    printCtx.clearAllSelections();
    for (const id of analysisListRowPrintIds) {
      printCtx.selectBlock(id, true);
    }
    printCtx.printSelected();
  }, [analysisListRowPrintIds, printCtx]);
  const singleEgoId =
    tabNav?.singleEgoView?.tab === 'inner' ? tabNav.singleEgoView.egoId : null;
  const listRows = useMemo(() => {
    if (!singleEgoId) return analysisRows;
    return analysisRows.filter((row) => row.egoId === singleEgoId);
  }, [analysisRows, singleEgoId]);
  const displayIndexByEgoId = useMemo(
    () => Object.fromEntries(analysisRows.map((row, index) => [row.egoId, index])),
    [analysisRows],
  );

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

  const openEgoDetailOnly = useCallback(
    (id: EgoScaleId) => {
      setOpenEgoId(id);
      scrollAnalysisTitleToTop();
    },
    [scrollAnalysisTitleToTop],
  );

  useEgoOkReportPrintTabLabel('속마음');

  useLayoutEffect(() => {
    if (embedMode) return;
    const focusEgo =
      singleEgoId ??
      (tabNav?.analysisDetailFocus?.tab === 'inner' ? tabNav.analysisDetailFocus.egoId : null);
    if (!focusEgo) return;
    openedFromDetailLinkRef.current = true;
    setOpenEgoId(focusEgo);
    if (tabNav?.analysisDetailFocus?.tab === 'inner') {
      tabNav.clearAnalysisDetailFocus('inner');
    }
    requestAnimationFrame(() => {
      scrollAnalysisTitleToTop();
      if (singleEgoId) return;
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(
          document.getElementById(egoOkInnerMindAnalysisRowId(focusEgo)),
        );
      });
    });
  }, [embedMode, singleEgoId, tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (embedMode) return;
    if (singleEgoId) {
      setOpenEgoId(singleEgoId);
      return;
    }
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(analysisRows[0]?.egoId ?? null);
  }, [analysisRows, embedMode, singleEgoId]);

  return (
    <div className="mx-auto w-full max-w-[753px] space-y-2">
      {!singleEgoId ? (
        <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
          <div className={compactTab ? 'space-y-2' : 'space-y-3'}>
            <EgoOkReportPrintableRoot
              blockId="inner-mind-glance"
              printTitle="속마음 — 한눈 요약"
              printSubtitle="겉·속 차이 개요"
            >
              <InnerMindAtAGlanceBlock rows={rows} compact={compactTab} />
            </EgoOkReportPrintableRoot>
            <EgoOkReportPrintableRoot
              blockId="inner-mind-chart-criteria"
              printTitle="속마음 — 차이 차트 · 해석 기준"
              printSubtitle="겉·속 차이 · 차이 % 구간"
              preserveChartColors
            >
              <div
                className={
                  compactTab
                    ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                    : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
                }
              >
                <div className="relative z-0 mx-auto w-[16.75rem] max-w-full shrink-0 overflow-visible lg:mx-0 lg:shrink-0">
                  <div className="flex w-full flex-col items-stretch gap-2">
                    <EgoOkInnerMindOverviewChart rows={chartRows} />
                  </div>
                </div>
                <div className="flex min-w-0 w-full flex-1 flex-col">
                  <InnerMindHeroCard
                    compact={compactTab}
                    titleNode={
                      <InnerMindInterpretationCriteriaTitle compact={compactTab} />
                    }
                  >
                    <InnerMindInterpretationCriteriaGrid compact={compactTab} />
                  </InnerMindHeroCard>
                </div>
              </div>
            </EgoOkReportPrintableRoot>
          </div>
        </ReportInsightBlock>
      ) : null}

      <ReportInsightBlock
        tone="sky"
        compact={compactTab}
        className={compactTab ? 'overflow-hidden !p-2.5' : 'overflow-hidden'}
      >
        <div className={compactTab ? 'grid gap-2' : 'grid gap-5'}>
          <section className={compactTab ? 'space-y-1.5' : 'space-y-3'}>
            {singleEgoId ? (
              <EgoOkAnalysisSingleEgoTitleRow
                titleRef={analysisTitleRef}
                titleTextClass={titleText}
                compact={compactTab}
                egoScaleId={singleEgoId}
                title={`${singleEgoId} 속마음 분석`}
                subtitle={
                  <EgoOkAnalysisSectionSubtitle compact={compactTab}>
                    요약 상세보기로 이동한 화면입니다. 다른 자아는 숨겨져 있습니다.
                  </EgoOkAnalysisSectionSubtitle>
                }
              />
            ) : (
              <div
                ref={analysisTitleRef}
                className="flex items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className={`${compactTab ? 'mb-0.5' : 'mb-1'} font-semibold text-slate-100 ${titleText}`}>
                    속마음 분석
                  </p>
                  <EgoOkAnalysisSectionSubtitle compact={compactTab}>
                    {INNER_MIND_ANALYSIS_LIST_HINT}
                  </EgoOkAnalysisSectionSubtitle>
                </div>
                <EgoOkReportPrintImmediateButton
                  onPrint={printAllAnalysisListRows}
                  compact={compactTab}
                  ariaLabel="속마음 분석 네 자아 모두 선택 후 인쇄"
                />
              </div>
            )}
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {listRows.map((row) => (
                <InnerMindAnalysisRow
                  key={row.egoId}
                  row={row}
                  index={displayIndexByEgoId[row.egoId] ?? 0}
                  detailOpen={openEgoId === row.egoId}
                  onTitleActivate={() => activateEgoFromTitle(row.egoId as EgoScaleId)}
                  onOpenDetailIfClosed={() => openEgoDetailOnly(row.egoId as EgoScaleId)}
                  compact={compactTab}
                  hideOrdinalBadge={singleEgoId != null}
                  hideDetailToggle={singleEgoId != null}
                />
              ))}
            </ol>
          </section>
        </div>
      </ReportInsightBlock>
      </div>
  );
}
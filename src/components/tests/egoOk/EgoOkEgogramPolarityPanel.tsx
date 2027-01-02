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
import { PolarityCounselMetricChartBlock } from '@/components/tests/egoOk/EgoOkAnalysisRowCounselMetricBlocks';
import { PolarityCounselSentence } from '@/components/tests/egoOk/EgoOkScaleCounselPointMetrics';
import { EgoOkCounselPointSectionHeading } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  egoOkPolarityAnalysisRowId,
  polarityAnalysisRowPrintBlockId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import { EgoOkReportPrintImmediateButton } from '@/components/tests/egoOk/EgoOkReportPrintImmediateButton';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  PolarityEgoAnalysisMetricStrip,
  renderTextWithPolarityShares,
} from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import { EgoOkReportAtAGlanceBlock } from '@/components/tests/egoOk/EgoOkReportAtAGlanceBlock';
import {
  buildEgogramPolarityRows,
  egogramPolarityBandChipCopy,
  egogramPolarityBandStarCount,
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  negativeBandTone,
  type EgogramNegativeBand,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import { buildPolarityReadingSections } from '@/lib/egoOkScaleTraitNarrative';
import { buildTraitScalePolaritySideLinesFromReport } from '@/lib/egoOkTraitOverviewSummary';
import { buildPolarityAtAGlanceSections } from '@/lib/egoOkPolarityAtAGlance';
import type { EgoOkReport, EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import { ClientSelfHelpTherapyTealSection } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import { EgoOkReportPrintableRoot } from '@/components/tests/egoOk/EgoOkReportPrintableSection';
import { useEgoOkReportPrintTabLabel } from '@/components/tests/egoOk/useEgoOkReportPrintTabLabel';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { buildPolarityRowClientTherapyExample } from '@/lib/egoOkSelfHelpTherapySupplementary';

const POLARITY_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

const POLARITY_ANALYSIS_LIST_HINT =
  '부정 %가 높은 자아가 위부터 나옵니다. ①번일수록 먼저 상담하면 좋습니다.';

function EgoOkAnalysisSectionSubtitle({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <p
      className={`font-normal leading-snug text-slate-400/90 ${compact ? 'mb-1 text-[11px]' : 'mb-2 text-xs'}`}
    >
      {children}
    </p>
  );
}

function PolarityRowDetailAffordance({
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

function PolarityInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`${main} font-semibold text-slate-300`}>해석 기준</span>
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-sky-200/90 ring-1 ring-white/10 ${badge}`}
      >
        부정 %
      </span>
    </span>
  );
}

const POLARITY_POLE_CRITERIA_LABEL_CLASS = {
  긍정: 'text-[#5ec8e8]',
  부정: 'text-[#ff6b7a]',
} as const;

function polarityCriteriaCellShell(compact: boolean | undefined, children: ReactNode) {
  const pad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  return (
    <div
      className={`min-w-0 rounded-lg border border-white/10 bg-white/[0.04] ring-1 ring-white/[0.06] ${pad}`}
    >
      {children}
    </div>
  );
}

function PolarityPoleCriteriaRelation({
  pole,
  compact,
}: {
  pole: '긍정' | '부정';
  compact?: boolean;
}) {
  const body = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const parenClass = 'font-normal text-slate-500';
  const poleClass = `font-semibold ${POLARITY_POLE_CRITERIA_LABEL_CLASS[pole]}`;
  const sumClass = 'font-semibold text-slate-300';
  const opClass = `inline-flex shrink-0 items-center font-mono text-sm font-black text-white/95 sm:text-base ${
    compact ? 'px-0.5' : 'px-1'
  }`;

  return (
    <span className={`inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-snug ${body}`}>
      <span className={parenClass}>(</span>
      <span className={poleClass}>{pole}</span>
      <span className={opClass} aria-label="나누기">
        ÷
      </span>
      <span className={sumClass}>긍정+부정</span>
      <span className={parenClass}>)</span>
    </span>
  );
}

function PolarityShareFormulaUnifiedRow({ compact }: { compact?: boolean }) {
  const labelSize = compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl';
  const pctSize = compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm';
  const body = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';

  const poleBlock = (pole: '긍정' | '부정') => (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
      <span className="inline-flex shrink-0 items-baseline gap-px">
        <span
          className={`font-bold leading-none ${labelSize} ${POLARITY_POLE_CRITERIA_LABEL_CLASS[pole]}`}
        >
          {pole}
        </span>
        <span className={`font-medium tabular-nums leading-none text-slate-400 ${pctSize}`}>(%)</span>
      </span>
      <PolarityPoleCriteriaRelation pole={pole} compact={compact} />
    </span>
  );

  return polarityCriteriaCellShell(
    compact,
    <p
      className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 leading-snug [word-break:keep-all] ${body}`}
    >
      {poleBlock('긍정')}
      <span className="shrink-0 font-normal text-slate-500" aria-hidden>
        ·
      </span>
      {poleBlock('부정')}
    </p>,
  );
}

function polarityCriteriaPctTone(band: EgogramNegativeBand): string {
  return negativeBandTone(band).split(' ')[0] ?? 'text-slate-200';
}

function PolarityCriteriaRangeText({
  range,
  band,
  compact,
}: {
  range: string;
  band: EgogramNegativeBand;
  compact?: boolean;
}) {
  const pctSize = compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg';
  const suffixSize = compact ? 'text-[10px] sm:text-[11px]' : 'text-xs sm:text-sm';
  const tone = polarityCriteriaPctTone(band);
  const suffixMatch = range.match(/^(.+?)\s+(이상|이하)$/);

  if (suffixMatch) {
    return (
      <>
        <span className={`font-mono font-normal tabular-nums tracking-tight ${pctSize} ${tone}`}>
          {suffixMatch[1]}
        </span>
        <span className={`ml-0.5 font-normal text-slate-300 ${suffixSize}`}>{suffixMatch[2]}</span>
      </>
    );
  }

  return (
    <span className={`font-mono font-normal tabular-nums tracking-tight ${pctSize} ${tone}`}>{range}</span>
  );
}

function PolarityInterpretationCriteriaCell({
  rule,
  compact,
}: {
  rule: (typeof EGOGRAM_POLARITY_INTERPRETATION_RULES)[number];
  compact?: boolean;
}) {
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';

  return polarityCriteriaCellShell(
    compact,
    <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
      <PolarityCriteriaRangeText range={rule.negativePctRange} band={rule.band} compact={compact} />
      <span className={`font-normal text-slate-100 ${parenSize}`}>
        <span className="font-normal text-slate-500">(</span>
        {rule.label}
        <span className="font-normal text-slate-500">)</span>
      </span>
    </p>,
  );
}

function PolarityInterpretationCriteriaLeadTitle({ compact }: { compact?: boolean }) {
  const titleClass = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  return (
    <p
      className={`pb-0.5 text-center font-semibold tracking-tight text-slate-100 [word-break:keep-all] ${titleClass}`}
    >
      4단계 부정 % 구간
    </p>
  );
}

/** 해석 기준 — 타이틀 · 긍·부 비율 · 부정% 구간 2행×2열 */
function PolarityInterpretationCriteriaGrid({ compact }: { compact?: boolean }) {
  const pairRows: (typeof EGOGRAM_POLARITY_INTERPRETATION_RULES)[number][][] = [];
  for (let i = 0; i < EGOGRAM_POLARITY_INTERPRETATION_RULES.length; i += 2) {
    pairRows.push(EGOGRAM_POLARITY_INTERPRETATION_RULES.slice(i, i + 2));
  }

  const rowGap = compact ? 'gap-1.5' : 'gap-2';
  const stackGap = compact ? 'space-y-1.5' : 'space-y-2';

  return (
    <div
      className={`rounded-xl border border-white/10 bg-black/15 p-2 ring-1 ring-white/[0.06] ${stackGap}`}
    >
      <PolarityInterpretationCriteriaLeadTitle compact={compact} />
      <PolarityShareFormulaUnifiedRow compact={compact} />
      {pairRows.map((pair, rowIndex) => (
        <div key={rowIndex} className={`grid grid-cols-2 ${rowGap}`}>
          {pair.map((rule) => (
            <PolarityInterpretationCriteriaCell key={rule.band} rule={rule} compact={compact} />
          ))}
        </div>
      ))}
    </div>
  );
}

function PolarityInsightCard({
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
  const titleClass = POLARITY_CARD_TITLE[title ?? ''] ?? 'text-slate-300';
  return (
    <ScaleGraphSideCard compact={compact} title={title ?? ''} titleClassName={titleClass}>
      {children}
    </ScaleGraphSideCard>
  );
}

/** 긍정·부정 블록 — 특징 + 긍/부정 관찰 문장 (5자아 공통) */
function PolarityPoleTraitList({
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

function PolarityAccentBody({
  text,
  highlightShares = false,
  compact = false,
}: {
  text: string;
  highlightShares?: boolean;
  compact?: boolean;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const body = highlightShares ? (
    renderTextWithPolarityShares(
      text,
      (chunk, key) => <Plus243KeyText key={key} text={chunk} />,
      { showScore: false, highlightBandQuotes: true },
    )
  ) : (
    <Plus243KeyText text={text} />
  );
  return (
    <div className={`flex gap-1.5 text-slate-200 ${bodyLead}`}>
      <span className="shrink-0 font-medium text-slate-400" aria-hidden>
        -
      </span>
      <span className="min-w-0">{body}</span>
    </div>
  );
}

function PolarityBandStarRating({
  band,
  compact = false,
}: {
  band: EgogramNegativeBand;
  compact?: boolean;
}) {
  const filled = egogramPolarityBandStarCount(band);
  const starSize = compact ? 'text-[11px]' : 'text-xs';
  const label = egogramPolarityBandChipCopy(band).label;
  const emptyFromLeft = 6 - filled;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-px ${starSize} leading-none`}
      title={label}
      aria-label={`해석 구간 ${label}, 별 ${filled}개`}
    >
      {Array.from({ length: 6 }, (_, i) => {
        const on = i >= emptyFromLeft;
        return (
          <span
            key={i}
            className={
              on
                ? 'text-amber-400/85'
                : 'text-slate-600/25'
            }
            aria-hidden
          >
            ★
          </span>
        );
      })}
    </span>
  );
}

function PolarityReadingInsightSections({
  scaleId,
  scale,
  report,
  polarityRow,
  polarityRowIndex,
  compact = false,
}: {
  scaleId: EgoScaleId;
  scale: EgoOkScaleScore;
  report?: EgoOkReport;
  polarityRow: EgogramPolarityRow;
  polarityRowIndex: number;
  compact?: boolean;
}) {
  const { positiveBody, negativeBody, counselLines } = buildPolarityReadingSections(scaleId, scale);
  const traitSideLines = report ? buildTraitScalePolaritySideLinesFromReport(scale, report) : null;
  const gap = compact ? 'space-y-2.5' : 'space-y-3';
  return (
    <div className={gap}>
      <div>
        <EgoOkReportInsightSectionLabel tone="strengths">긍정</EgoOkReportInsightSectionLabel>
        <PolarityPoleTraitList
          traitLine={positiveBody}
          observationLine={traitSideLines?.positiveLine}
          compact={compact}
        />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkReportInsightSectionLabel tone="caution">부정</EgoOkReportInsightSectionLabel>
        <PolarityPoleTraitList
          traitLine={negativeBody}
          observationLine={traitSideLines?.negativeLine}
          compact={compact}
        />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkCounselPointSectionHeading scaleId={scaleId} compact={compact} hideReturnLink />
        <div className={`mt-1.5 ${compact ? 'space-y-1.5' : 'space-y-2'}`}>
          {counselLines.map((line, index) => (
            <PolarityAccentBody
              key={`${line.slice(0, 24)}-${index}`}
              text={line}
              highlightShares={index === 0}
              compact={compact}
            />
          ))}
        </div>
        <div
          className={
            compact ? 'mt-3 border-t border-white/10 pt-3' : 'mt-4 border-t border-white/10 pt-4'
          }
        >
          <PolarityCounselMetricChartBlock
            row={polarityRow}
            index={polarityRowIndex}
            compact={compact}
            scaleReturnInHeader
            sentence={<PolarityCounselSentence polarityRow={polarityRow} />}
          />
        </div>
      </div>
    </div>
  );
}

function EgoPolarityAnalysisRow({
  row,
  index,
  scale,
  report,
  detailOpen,
  onTitleActivate,
  onOpenDetailIfClosed,
  compact = false,
  hideOrdinalBadge = false,
  hideDetailToggle = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  scale: EgoOkScaleScore;
  report?: EgoOkReport;
  detailOpen: boolean;
  onTitleActivate: () => void;
  onOpenDetailIfClosed: () => void;
  compact?: boolean;
  /** 요약 상세보기 단일 자아 화면 — 행 앞 순번 숨김 */
  hideOrdinalBadge?: boolean;
  /** 요약 상세보기 단일 자아 — 상세보기 토글 숨김 */
  hideDetailToggle?: boolean;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'px-2.5 py-2 sm:px-3' : 'px-3 py-3 sm:px-4';
  const rowPrintSectionTitle = `${index + 1} ${row.id} ${row.label}`;
  const insightsBlockId = `polarity-${row.id}-insights`;
  const selfHelpPrintBlockId = `polarity-${row.id}-self-help`;
  const rowPrintBlockId = polarityAnalysisRowPrintBlockId(row.id as EgoScaleId);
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
  const { counselLines } = buildPolarityReadingSections(row.id as EgoScaleId, scale);
  const clientSelfHelpExample = useMemo(
    () => buildPolarityRowClientTherapyExample(row, counselLines[0]),
    [counselLines, row],
  );
  const printSectionBelowLabel = useMemo(
    () => (
      <div
        className={`mb-3 border-b border-white/15 pb-3 ${compact ? 'space-y-1.5' : 'space-y-2'}`}
        data-ego-ok-print-row-header-below-section
        data-ego-ok-print-keep-color
      >
        <p
          className={`font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
        >
          {!hideOrdinalBadge ? (
            <span className="mr-2 inline-flex align-middle">
              <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
            </span>
          ) : null}
          <span className="text-slate-50">{row.id}</span>
          <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
        </p>
        <PolarityEgoAnalysisMetricStrip
          compact={compact}
          negativePct={row.negativePct}
          negativeBand={row.band}
          verdictSlot={<PolarityBandStarRating band={row.band} compact={compact} />}
        />
      </div>
    ),
    [compact, hideOrdinalBadge, index, row],
  );

  const detailBody = (
    <>
      <EgoOkReportPrintableRoot blockId={insightsBlockId} printTitle={rowPrintSectionTitle} className="min-w-0">
        <PolarityReadingInsightSections
          scaleId={row.id as EgoScaleId}
          scale={scale}
          report={report}
          polarityRow={row}
          polarityRowIndex={index}
          compact={compact}
        />
      </EgoOkReportPrintableRoot>
      <div className="border-t border-white/10 pt-2.5">
        <ClientSelfHelpTherapyTealSection
          examples={[clientSelfHelpExample]}
          layout="single"
          subtitleTopicMode="polarity"
          className="!mt-0"
          singleGuideStartsClosed
          printSectionBelowLabel={printSectionBelowLabel}
          blockPrint={{
            id: selfHelpPrintBlockId,
            title: rowPrintSectionTitle,
            omitSectionHeadingInBundle: true,
            documentHeadingSuffix: '내담자 자율치료',
          }}
          therapyPrintScopeId={`polarity-${row.id}-therapy`}
          therapyPrintTitlePrefix={rowPrintSectionTitle}
          selfHelpPrintBlockId={selfHelpPrintBlockId}
          onSelfHelpPrintBefore={() => {
            if (!detailOpen) onOpenDetailIfClosed();
          }}
        />
      </div>
    </>
  );

  const activateTitleFromKeyboard = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onTitleActivate();
    }
  };

  const metricActionsEnd = (
    <span
      className="inline-flex shrink-0 items-center gap-2"
      data-ego-ok-no-print
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {!hideDetailToggle ? (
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
          <PolarityRowDetailAffordance open={detailOpen} compact={compact} />
        </button>
      ) : null}
      {detailOpen ? (
        <EgoOkReportPrintImmediateButton
          mode="block"
          blockId={rowPrintBlockId}
          compact={compact}
          ariaLabel={`${row.id} 부정성 분석 인쇄`}
        />
      ) : null}
    </span>
  );

  return (
    <li
      id={egoOkPolarityAnalysisRowId(row.id as EgoScaleId)}
      className={`first:border-t-0 ${rowPad} ${
        detailOpen ? 'rounded-xl border border-rose-400/30 bg-rose-950/10 ring-1 ring-rose-400/15' : ''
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
              <p
                className={`min-w-0 flex-1 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
              >
                <span className="text-slate-50">{row.id}</span>
                <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
              </p>
              {hideDetailToggle && detailOpen ? (
                <EgoOkReportPrintImmediateButton
                  mode="block"
                  blockId={rowPrintBlockId}
                  compact={compact}
                  ariaLabel={`${row.id} 부정성 분석 인쇄`}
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
            <PolarityEgoAnalysisMetricStrip
              compact={compact}
              negativePct={row.negativePct}
              negativeBand={row.band}
              verdictSlot={<PolarityBandStarRating band={row.band} compact={compact} />}
              actionsEnd={hideDetailToggle ? null : metricActionsEnd}
            />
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
          {detailBody}
        </div>
      </div>
    </li>
  );
}

function orderPolarityRowsByPattern(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  return EGO_SCALE_PATTERN_ORDER.flatMap((id) => (byId[id] ? [byId[id]!] : []));
}

/** 자아별 부정성 분석 — 부정 % 높은 자아가 위 */
function orderPolarityRowsByNegativePct(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const patternRank = Object.fromEntries(EGO_SCALE_PATTERN_ORDER.map((id, index) => [id, index]));
  return [...rows].sort((a, b) => {
    if (b.negativePct !== a.negativePct) return b.negativePct - a.negativePct;
    return (patternRank[a.id] ?? 0) - (patternRank[b.id] ?? 0);
  });
}

export default function EgoOkEgogramPolarityPanel({
  egogram,
  report,
  compactTab = false,
}: {
  egogram: EgoOkScaleScore[];
  report?: EgoOkReport;
  compactTab?: boolean;
}) {
  const scaleById = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const polarityRows = useMemo(() => buildEgogramPolarityRows(egogram), [egogram]);
  const chartRows = useMemo(() => orderPolarityRowsByPattern(polarityRows), [polarityRows]);
  const analysisRows = useMemo(
    () => orderPolarityRowsByNegativePct(polarityRows),
    [polarityRows],
  );
  const polarityGlanceSections = useMemo(
    () => buildPolarityAtAGlanceSections(polarityRows),
    [polarityRows],
  );
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;
  const [openEgoId, setOpenEgoId] = useState<EgoScaleId | null>(null);
  const analysisTitleRef = useRef<HTMLDivElement>(null);
  const tabNav = useEgoOkReportTabNav();
  const printCtx = useEgoOkReportBlockPrintOptional();
  const openedFromDetailLinkRef = useRef(false);
  const analysisListRowPrintIds = useMemo(
    () => analysisRows.map((row) => polarityAnalysisRowPrintBlockId(row.id as EgoScaleId)),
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
    tabNav?.singleEgoView?.tab === 'polarity' ? tabNav.singleEgoView.egoId : null;
  const listRows = useMemo(() => {
    if (!singleEgoId) return analysisRows;
    return analysisRows.filter((row) => row.id === singleEgoId);
  }, [analysisRows, singleEgoId]);
  const displayIndexByEgoId = useMemo(
    () => Object.fromEntries(analysisRows.map((row, index) => [row.id, index])),
    [analysisRows],
  );

  const scrollAnalysisTitleToTop = useCallback(() => {
    scrollReportPanelElementToVisibleTop(analysisTitleRef.current);
  }, []);

  const toggleEgoDetail = useCallback((id: EgoScaleId) => {
    setOpenEgoId((prev) => (prev === id ? null : id));
  }, []);

  const openEgoDetailOnly = useCallback(
    (id: EgoScaleId) => {
      setOpenEgoId(id);
      scrollAnalysisTitleToTop();
    },
    [scrollAnalysisTitleToTop],
  );

  useEgoOkReportPrintTabLabel('부정성');

  const activateEgoFromTitle = useCallback(
    (id: EgoScaleId) => {
      toggleEgoDetail(id);
      scrollAnalysisTitleToTop();
    },
    [scrollAnalysisTitleToTop, toggleEgoDetail],
  );

  useLayoutEffect(() => {
    const focusEgo =
      singleEgoId ??
      (tabNav?.analysisDetailFocus?.tab === 'polarity' ? tabNav.analysisDetailFocus.egoId : null);
    if (!focusEgo) return;
    openedFromDetailLinkRef.current = true;
    setOpenEgoId(focusEgo);
    if (singleEgoId) return;
    requestAnimationFrame(() => {
      scrollAnalysisTitleToTop();
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(
          document.getElementById(egoOkPolarityAnalysisRowId(focusEgo)),
        );
      });
    });
  }, [singleEgoId, tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (tabNav?.analysisDetailFocus?.tab === 'polarity') {
      tabNav.clearAnalysisDetailFocus('polarity');
    }
  }, [tabNav, tabNav?.analysisDetailFocus]);

  useEffect(() => {
    if (singleEgoId) {
      setOpenEgoId(singleEgoId);
      return;
    }
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(null);
  }, [analysisRows, singleEgoId]);

  return (
    <div className="mx-auto w-full max-w-[753px] space-y-2">
      {!singleEgoId ? (
        <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
          <div className={compactTab ? 'space-y-2' : 'space-y-3'}>
            <EgoOkReportPrintableRoot
              blockId="polarity-glance"
              printTitle="부정성 — 한눈 요약"
              printSubtitle="긍정·부정 % 개요"
            >
              <EgoOkReportAtAGlanceBlock
                sections={polarityGlanceSections}
                compact={compactTab}
                signalsMode="polarity"
              />
            </EgoOkReportPrintableRoot>
            <EgoOkReportPrintableRoot
              blockId="polarity-chart-criteria"
              printTitle="부정성 — 비율 차트 · 해석 기준"
              printSubtitle="부정 % · 구간"
              preserveChartColors
            >
              <div
                className={
                  compactTab
                    ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                    : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
                }
              >
                <div className="relative z-0 mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 overflow-visible lg:mx-0 lg:shrink-0">
                  <EgoOkEgogramPolarityOverviewChart rows={chartRows} />
                </div>
                <div className="flex min-w-0 w-full flex-1 flex-col">
                  <PolarityInsightCard
                    compact={compactTab}
                    titleNode={<PolarityInterpretationCriteriaTitle compact={compactTab} />}
                  >
                    <PolarityInterpretationCriteriaGrid compact={compactTab} />
                  </PolarityInsightCard>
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
                title={`${singleEgoId} 부정성 분석`}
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
                    자아별 부정성 분석
                  </p>
                  <EgoOkAnalysisSectionSubtitle compact={compactTab}>
                    {POLARITY_ANALYSIS_LIST_HINT}
                  </EgoOkAnalysisSectionSubtitle>
                </div>
                <EgoOkReportPrintImmediateButton
                  onPrint={printAllAnalysisListRows}
                  compact={compactTab}
                  ariaLabel="부정성 분석 다섯 자아 모두 선택 후 인쇄"
                />
              </div>
            )}
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {listRows.map((row) => (
                <EgoPolarityAnalysisRow
                  key={row.id}
                  row={row}
                  index={displayIndexByEgoId[row.id] ?? 0}
                  scale={scaleById[row.id]!}
                  report={report}
                  detailOpen={openEgoId === row.id}
                  onTitleActivate={() => activateEgoFromTitle(row.id as EgoScaleId)}
                  onOpenDetailIfClosed={() => openEgoDetailOnly(row.id as EgoScaleId)}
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
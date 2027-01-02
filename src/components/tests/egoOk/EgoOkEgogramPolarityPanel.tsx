'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { EgoOkAnalysisSingleEgoTitleRow } from '@/components/tests/egoOk/EgoOkAnalysisSingleEgoTitleRow';
import { PolarityCounselMetricChartBlock } from '@/components/tests/egoOk/EgoOkAnalysisRowCounselMetricBlocks';
import { PolarityCounselSentence } from '@/components/tests/egoOk/EgoOkScaleCounselPointMetrics';
import { EgoOkCounselPointSectionHeading } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  egoOkPolarityAnalysisRowId,
  scrollEgoOkActiveTabPageHeaderToPanelTop,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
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

function PolarityRowDetailAffordance({ compact }: { compact?: boolean }) {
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

function PolarityInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`${main} font-semibold text-slate-300`}>해석 기준</span>
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-sky-200/90 ring-1 ring-white/10 ${badge}`}
      >
        부정 %
      </span>
    </span>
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
  const pad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';

  return (
    <div
      className={`min-w-0 rounded-lg border border-white/10 bg-white/[0.04] ring-1 ring-white/[0.06] ${pad}`}
    >
      <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
        <PolarityCriteriaRangeText range={rule.negativePctRange} band={rule.band} compact={compact} />
        <span className={`font-normal text-slate-100 ${parenSize}`}>
          <span className="font-normal text-slate-500">(</span>
          {rule.label}
          <span className="font-normal text-slate-500">)</span>
        </span>
      </p>
    </div>
  );
}

/** 해석 기준 — 6구간을 2열×3행 카드 */
function PolarityInterpretationCriteriaGrid({ compact }: { compact?: boolean }) {
  const pairRows: (typeof EGOGRAM_POLARITY_INTERPRETATION_RULES)[number][][] = [];
  for (let i = 0; i < EGOGRAM_POLARITY_INTERPRETATION_RULES.length; i += 2) {
    pairRows.push(EGOGRAM_POLARITY_INTERPRETATION_RULES.slice(i, i + 2));
  }

  return (
    <div
      className={`rounded-xl border border-white/10 bg-black/15 p-2 ring-1 ring-white/[0.06] ${
        compact ? 'space-y-1.5' : 'space-y-2'
      }`}
    >
      {pairRows.map((pair, rowIndex) => (
        <div key={rowIndex} className={`grid grid-cols-2 ${compact ? 'gap-1.5' : 'gap-2'}`}>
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
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'px-2.5 py-2 sm:px-3' : 'px-3 py-3 sm:px-4';
  const rowPrintSectionTitle = `${index + 1} ${row.id} ${row.label}`;
  const insightsBlockId = `polarity-${row.id}-insights`;
  const selfHelpPrintBlockId = `polarity-${row.id}-self-help`;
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

  return (
    <li
      id={egoOkPolarityAnalysisRowId(row.id as EgoScaleId)}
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
            {!hideOrdinalBadge ? (
              <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
            ) : null}
            <div className="relative min-w-0 flex-1">
              <p
                className={`min-w-0 font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
              >
                <span className="text-slate-50">{row.id}</span>
                <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
              </p>
              {!detailOpen ? (
                <span className="absolute inset-0 flex items-center justify-center">
                  <PolarityRowDetailAffordance compact={compact} />
                </span>
              ) : null}
            </div>
          </div>
          <div className={`${compact ? 'mt-1.5' : 'mt-2'} pointer-events-none`}>
            <PolarityEgoAnalysisMetricStrip
              compact={compact}
              negativePct={row.negativePct}
              negativeBand={row.band}
              verdictSlot={<PolarityBandStarRating band={row.band} compact={compact} />}
            />
          </div>
        </button>

        {detailOpen ? (
          <div
            className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
              compact ? 'px-2.5 py-2.5' : 'px-3 py-3'
            }`}
          >
            {detailBody}
          </div>
        ) : null}
        {!detailOpen ? (
          <div
            className="hidden"
            data-ego-ok-print-collapsed-fallback
            aria-hidden
          >
            <div
              className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
                compact ? 'px-2.5 py-2.5' : 'px-3 py-3'
              }`}
            >
              {detailBody}
            </div>
          </div>
        ) : null}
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
  const openedFromDetailLinkRef = useRef(false);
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
    if (tabNav?.analysisDetailFocus?.tab === 'polarity') {
      tabNav.clearAnalysisDetailFocus('polarity');
    }
    requestAnimationFrame(() => {
      if (singleEgoId) {
        scrollEgoOkActiveTabPageHeaderToPanelTop();
        return;
      }
      scrollAnalysisTitleToTop();
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(
          document.getElementById(egoOkPolarityAnalysisRowId(focusEgo)),
        );
      });
    });
  }, [singleEgoId, tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (singleEgoId) {
      setOpenEgoId(singleEgoId);
      return;
    }
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(analysisRows[0]?.id ?? null);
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
              <div ref={analysisTitleRef}>
                <p className={`${compactTab ? 'mb-0.5' : 'mb-1'} font-semibold text-slate-100 ${titleText}`}>
                  자아별 부정성 분석
                </p>
                <EgoOkAnalysisSectionSubtitle compact={compactTab}>
                  {POLARITY_ANALYSIS_LIST_HINT}
                </EgoOkAnalysisSectionSubtitle>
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
                />
              ))}
            </ol>
          </section>
        </div>
      </ReportInsightBlock>
    </div>
  );
}
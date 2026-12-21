'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  egoOkPolarityAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { PolarityInsightRich } from '@/components/tests/egoOk/PolarityInsightRich';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  PolarityShareMetricChips,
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
import {
  buildEgogramPolarityOverviewSummary,
  buildEgogramPolarityRows,
  egogramPolarityBandChipCopy,
  egogramPolarityBandStarCount,
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  negativeBandTone,
  type EgogramNegativeBand,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import { buildPolarityReadingSections } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
} from '@/components/tests/egoOk/egoOkReportReadable';

const POLARITY_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

function PolarityRowDetailAffordance({ open, compact }: { open: boolean; compact?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 font-semibold text-sky-300 ${
        compact ? 'text-[11px]' : 'text-xs sm:text-sm'
      }`}
    >
      상세보기
      <svg
        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden
      >
        <path d="M5.25 7.75 10 12.5l4.75-4.75H5.25z" />
      </svg>
    </span>
  );
}

function PolarityInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`${main} font-semibold text-violet-300`}>해석 기준</span>
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-rose-400/45 bg-gradient-to-b from-rose-500/20 to-rose-950/55 px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-rose-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] ring-1 ring-rose-500/30 ${badge}`}
      >
        부정 %
      </span>
    </span>
  );
}

const POLARITY_CRITERIA_BAND_ACCENT: Record<EgogramNegativeBand, string> = {
  within40: 'border-l-emerald-400/70 shadow-[inset_0_1px_0_0_rgba(52,211,153,0.12)]',
  '41-45': 'border-l-sky-400/70 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.1)]',
  '46-50': 'border-l-amber-400/70 shadow-[inset_0_1px_0_0_rgba(251,191,36,0.1)]',
  '51-55': 'border-l-orange-400/75 shadow-[inset_0_1px_0_0_rgba(251,146,60,0.1)]',
  '56-60': 'border-l-rose-400/75 shadow-[inset_0_1px_0_0_rgba(251,113,133,0.1)]',
  over60: 'border-l-rose-300/90 shadow-[inset_0_1px_0_0_rgba(253,164,175,0.12)]',
};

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
        <span className={`font-mono font-bold tabular-nums tracking-tight ${pctSize} ${tone}`}>
          {suffixMatch[1]}
        </span>
        <span className={`ml-0.5 font-semibold text-slate-300 ${suffixSize}`}>{suffixMatch[2]}</span>
      </>
    );
  }

  return (
    <span className={`font-mono font-bold tabular-nums tracking-tight ${pctSize} ${tone}`}>{range}</span>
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
      className={`min-w-0 rounded-lg border border-white/10 border-l-[3px] bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-transparent ring-1 ring-white/[0.06] ${POLARITY_CRITERIA_BAND_ACCENT[rule.band]} ${pad}`}
    >
      <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
        <PolarityCriteriaRangeText range={rule.negativePctRange} band={rule.band} compact={compact} />
        <span className={`font-semibold text-slate-100 ${parenSize}`}>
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
      className={`rounded-xl border border-white/10 bg-black/20 p-2 ring-1 ring-violet-500/10 ${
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
      <ScaleGraphSideCard compact={compact} title={titleNode} titleClassName="text-violet-300">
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
  if (!highlightShares) {
    return (
      <p className={`mt-1.5 ${bodyLead}`}>
        <Plus243KeyText text={text} />
      </p>
    );
  }
  return (
    <p className={`mt-1.5 ${bodyLead}`}>
      {renderTextWithPolarityShares(
        text,
        (chunk, key) => <Plus243KeyText key={key} text={chunk} />,
        { showScore: false },
      )}
    </p>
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
  const starSize = compact ? 'text-sm' : 'text-base';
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
                ? 'text-orange-400 drop-shadow-[0_0_6px_rgba(251,146,60,0.35)]'
                : 'text-slate-600/35'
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

function PolarityReadingSubsections({
  scaleId,
  scale,
  compact = false,
}: {
  scaleId: EgoScaleId;
  scale: EgoOkScaleScore;
  compact?: boolean;
}) {
  const { positiveBody, negativeBody, counselLines } = buildPolarityReadingSections(scaleId, scale);
  const gap = compact ? 'space-y-2.5' : 'space-y-3';

  return (
    <div className={gap}>
      <div>
        <EgoOkReportInsightSectionLabel tone="strengths">긍정</EgoOkReportInsightSectionLabel>
        <PolarityAccentBody text={positiveBody} compact={compact} />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkReportInsightSectionLabel tone="caution">부정</EgoOkReportInsightSectionLabel>
        <PolarityAccentBody text={negativeBody} compact={compact} />
      </div>
      <div className="border-t border-white/10 pt-2.5">
        <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
        <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
          {counselLines.map((line, index) => (
            <PolarityAccentBody
              key={`${line.slice(0, 24)}-${index}`}
              text={line}
              highlightShares={index === 0}
              compact={compact}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function EgoPolarityAnalysisRow({
  row,
  index,
  scale,
  detailOpen,
  onSelect,
  onTitleActivate,
  compact = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  scale: EgoOkScaleScore;
  detailOpen: boolean;
  onSelect: () => void;
  onTitleActivate: () => void;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'within40';
  const priority = ['51-55', '56-60', 'over60'].includes(row.band);
  const badgeTone = priority ? 'priority' : needsCare ? 'caution' : 'neutral';
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4';
  const titleBlockPad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2 sm:px-3';

  return (
    <li
      id={egoOkPolarityAnalysisRowId(row.id as EgoScaleId)}
      className={`flex items-start border-t border-white/10 first:border-t-0 ${rowPad} ${
        priority ? 'bg-rose-950/15' : needsCare ? 'bg-white/[0.03]' : ''
      } ${detailOpen ? 'bg-white/[0.04]' : ''}`}
    >
      <EgoOkScaleOrdinalBadge n={index + 1} tone={badgeTone} compact={compact} />
      <div className={`min-w-0 flex-1 ${bodyLead}`}>
        <button
          type="button"
          className={`w-full cursor-pointer rounded-lg border border-white/12 bg-white/[0.04] text-left outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-sky-400/50 ${titleBlockPad}`}
          aria-expanded={detailOpen}
          onClick={onTitleActivate}
        >
          <div className="flex items-start justify-between gap-2">
            <p
              className={`min-w-0 font-semibold text-slate-100 ${compact ? 'text-sm leading-snug' : 'text-sm sm:text-base'}`}
            >
              {row.id}
              <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
            </p>
            <PolarityRowDetailAffordance open={detailOpen} compact={compact} />
          </div>
        </button>
        <button
          type="button"
          className={`mt-1.5 w-full cursor-pointer rounded-lg text-left outline-none ring-offset-2 ring-offset-slate-950 focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
            compact ? '' : 'sm:mt-2'
          }`}
          aria-expanded={detailOpen}
          onClick={onSelect}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <div className="min-w-0 flex-1 [&>div]:mt-0">
              <PolarityShareMetricChips
                compact={compact}
                negativePct={row.negativePct}
                negativeBand={row.band}
              />
            </div>
            <PolarityBandStarRating band={row.band} compact={compact} />
          </div>
        </button>

        {detailOpen ? (
          <div
            className={`rounded-lg border border-white/15 bg-slate-950/45 ${
              compact ? 'mt-2 px-2.5 py-2.5' : 'mt-3 px-3 py-3'
            }`}
          >
            <PolarityReadingSubsections scaleId={row.id as EgoScaleId} scale={scale} compact={compact} />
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
  compactTab = false,
}: {
  egogram: EgoOkScaleScore[];
  compactTab?: boolean;
}) {
  const scaleById = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const polarityRows = useMemo(() => buildEgogramPolarityRows(egogram), [egogram]);
  const chartRows = useMemo(() => orderPolarityRowsByPattern(polarityRows), [polarityRows]);
  const analysisRows = useMemo(
    () => orderPolarityRowsByNegativePct(polarityRows),
    [polarityRows],
  );
  const overview = buildEgogramPolarityOverviewSummary(egogram);
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;
  const [openEgoId, setOpenEgoId] = useState<EgoScaleId | null>(null);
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
    const focus = tabNav?.analysisDetailFocus;
    if (focus?.tab !== 'polarity') return;
    openedFromDetailLinkRef.current = true;
    setOpenEgoId(focus.egoId);
    tabNav?.clearAnalysisDetailFocus('polarity');
    requestAnimationFrame(() => {
      scrollAnalysisTitleToTop();
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(
          document.getElementById(egoOkPolarityAnalysisRowId(focus.egoId)),
        );
      });
    });
  }, [tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(analysisRows[0]?.id ?? null);
  }, [analysisRows]);

  return (
    <>
      <div className="mx-auto w-full max-w-[753px]">
        <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
          <div
            className={
              compactTab
                ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
            }
          >
            <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 lg:mx-0 lg:shrink-0">
              <EgoOkEgogramPolarityOverviewChart rows={chartRows} />
            </div>
            <div className={`flex min-w-0 w-full flex-1 flex-col ${compactTab ? 'gap-2' : 'gap-2.5'}`}>
              <PolarityInsightCard compact={compactTab} title="한눈 요약">
                <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                  <PolarityInsightRich text={overview} />
                </p>
              </PolarityInsightCard>
              <PolarityInsightCard
                compact={compactTab}
                titleNode={<PolarityInterpretationCriteriaTitle compact={compactTab} />}
              >
                <PolarityInterpretationCriteriaGrid compact={compactTab} />
              </PolarityInsightCard>
            </div>
          </div>
        </ReportInsightBlock>
      </div>

      <div className={`mx-auto w-full max-w-[753px] ${compactTab ? 'mt-2' : 'mt-4'}`}>
        <ReportInsightBlock
          tone="sky"
          compact={compactTab}
          className={compactTab ? 'overflow-hidden !p-2.5' : 'overflow-hidden'}
        >
          <div className={compactTab ? 'grid gap-2' : 'grid gap-5'}>
            <section>
              <div
                ref={analysisTitleRef}
                className={
                  compactTab
                    ? 'rounded-xl border border-white/12 bg-gradient-to-br from-sky-500/[0.14] via-slate-900/50 to-black/25 px-2.5 py-2.5 ring-1 ring-sky-400/15'
                    : 'rounded-xl border border-white/12 bg-gradient-to-br from-sky-500/[0.14] via-slate-900/50 to-black/25 px-3.5 py-3.5 sm:px-4 sm:py-4 ring-1 ring-sky-400/15'
                }
              >
                <p className={`font-semibold text-slate-100 ${titleText}`}>자아별 부정성 분석</p>
              </div>
              <ol
                className={`divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15 ${
                  compactTab ? 'mt-2' : 'mt-3'
                }`}
              >
                {analysisRows.map((row, index) => (
                  <EgoPolarityAnalysisRow
                    key={row.id}
                    row={row}
                    index={index}
                    scale={scaleById[row.id]!}
                    detailOpen={openEgoId === row.id}
                    onSelect={() => toggleEgoDetail(row.id as EgoScaleId)}
                    onTitleActivate={() => activateEgoFromTitle(row.id as EgoScaleId)}
                    compact={compactTab}
                  />
                ))}
              </ol>
            </section>
          </div>
        </ReportInsightBlock>
      </div>
    </>
  );
}
'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  egoOkPolarityAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { PolarityInsightRich } from '@/components/tests/egoOk/PolarityInsightRich';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  PolarityEgoAnalysisMetricStrip,
  renderTextWithPolarityShares,
} from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  EgoOkScaleOrdinalBadge,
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

function PolarityAnalysisSectionTitle({
  compact,
  titleRef,
}: {
  compact?: boolean;
  titleRef: RefObject<HTMLDivElement | null>;
}) {
  const pad = compact ? 'px-3.5 py-3.5' : 'px-4 py-4 sm:px-5 sm:py-[1.15rem]';
  const minH = compact ? 'min-h-[3.35rem]' : 'min-h-[3.75rem] sm:min-h-[4rem]';
  const titleSize = compact
    ? 'text-[15px] font-bold leading-snug'
    : 'text-base font-bold leading-snug sm:text-[1.0625rem] sm:leading-normal';
  const accentH = compact ? 'h-9' : 'h-10 sm:h-11';
  return (
    <div ref={titleRef} className={`relative overflow-hidden rounded-2xl ${pad} ${minH}`}>
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-rose-400/[0.07] via-violet-500/[0.04] to-slate-900/20"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,rgba(251,113,133,0.1),transparent_55%)]"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] ring-1 ring-inset ring-white/[0.05]"
        aria-hidden
      />
      <div className="relative flex h-full min-h-[inherit] items-center gap-3.5">
        <span
          className={`${accentH} w-[3px] shrink-0 rounded-full bg-gradient-to-b from-rose-300/85 via-violet-300/50 to-transparent`}
          aria-hidden
        />
        <h3
          className={`m-0 tracking-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] ${titleSize}`}
        >
          자아별 부정성 분석
        </h3>
      </div>
    </div>
  );
}

function PolarityRowDetailAffordance({ open, compact }: { open: boolean; compact?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 font-medium text-slate-400 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      상세보기
      <svg
        className={`h-3.5 w-3.5 shrink-0 text-rose-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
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
  onTitleActivate,
  compact = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  scale: EgoOkScaleScore;
  detailOpen: boolean;
  onTitleActivate: () => void;
  compact?: boolean;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const cardShell = detailOpen
    ? 'border-white/[0.14] bg-gradient-to-br from-white/[0.06] to-white/[0.02] ring-1 ring-white/[0.08]'
    : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.09] hover:bg-white/[0.035]';

  return (
    <li id={egoOkPolarityAnalysisRowId(row.id as EgoScaleId)} className="list-none">
      <article
        className={`group rounded-xl border transition-[border-color,background,box-shadow] duration-200 ${cardShell}`}
      >
        <div className={`flex items-stretch gap-2.5 ${compact ? 'px-2.5 py-2' : 'gap-3 px-3 py-2.5 sm:px-3.5'}`}>
          <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
          <div className={`min-w-0 flex-1 ${bodyLead}`}>
            <button
              type="button"
              className={`block w-full cursor-pointer rounded-lg px-1 text-left outline-none ring-offset-2 ring-offset-slate-950 transition-colors hover:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-sky-400/40 ${
                compact ? 'py-1.5' : 'py-2'
              }`}
              aria-expanded={detailOpen}
              onClick={onTitleActivate}
            >
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`min-w-0 font-semibold tracking-tight text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
                >
                  <span className="text-slate-50">{row.id}</span>
                  <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
                </p>
                <PolarityRowDetailAffordance open={detailOpen} compact={compact} />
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
                className={`border-t border-white/8 bg-black/20 ${
                  compact ? 'mt-2 px-2 pb-2.5 pt-2.5' : 'mt-2.5 px-2.5 pb-3 pt-3 sm:px-3'
                }`}
              >
                <PolarityReadingSubsections scaleId={row.id as EgoScaleId} scale={scale} compact={compact} />
              </div>
            ) : null}
          </div>
        </div>
      </article>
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
              <PolarityAnalysisSectionTitle compact={compactTab} titleRef={analysisTitleRef} />
              <ol className={`flex flex-col ${compactTab ? 'mt-2 gap-2' : 'mt-3 gap-2.5'}`}>
                {analysisRows.map((row, index) => (
                  <EgoPolarityAnalysisRow
                    key={row.id}
                    row={row}
                    index={index}
                    scale={scaleById[row.id]!}
                    detailOpen={openEgoId === row.id}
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
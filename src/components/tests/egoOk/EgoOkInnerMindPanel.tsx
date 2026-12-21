'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  egoOkInnerMindAnalysisRowId,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import EgoOkInnerMindOverviewChart from '@/components/tests/egoOk/EgoOkInnerMindOverviewChart';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { INNER_MIND_GAP_SIGN_CLASS } from '@/lib/egoOkInnerMind';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindOverviewSummary,
  buildInnerMindReadingLines,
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
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
  '해석 기준': 'text-violet-300',
};

/** 쌍별 분석 제목 — 겉·속 연결 화살표 */
const INNER_MIND_PAIR_LINK_CLASS =
  'mx-1.5 inline-flex shrink-0 items-center justify-center rounded-md bg-slate-700/80 px-2 py-0.5 text-[15px] font-bold leading-none tracking-tight text-violet-100 ring-1 ring-violet-300/45 sm:mx-2 sm:text-base';

/** CP·NP·U+·U− 등 쌍 코드 — 동일 글자 크기(모노 제거) */
const INNER_MIND_PAIR_ID_CLASS = 'text-sm font-bold leading-none tracking-wide sm:text-base';

const INNER_MIND_METRIC_SEP = 'mx-2 shrink-0 font-bold leading-none text-slate-400/90 select-none';

function innerMindMetricStripShell(band: InnerMindGapBand): string {
  const base = 'inline-flex max-w-full flex-wrap items-center gap-y-0.5 rounded-md px-2.5 py-1.5 ring-1';
  if (band === 'aligned') return `${base} bg-emerald-950/25 ring-emerald-400/30`;
  if (band === 'mild') return `${base} bg-sky-950/30 ring-sky-400/28`;
  if (band === 'notice') return `${base} bg-amber-950/22 ring-amber-400/32`;
  return `${base} bg-rose-950/28 ring-rose-400/35`;
}

function innerMindBandVerdictChip(band: InnerMindGapBand): string {
  const base = 'rounded-md px-2 py-0.5 text-xs font-bold leading-snug ring-1 sm:text-[13px]';
  if (band === 'aligned') return `${base} bg-emerald-500/20 text-emerald-100 ring-emerald-300/40`;
  if (band === 'mild') return `${base} bg-sky-500/20 text-sky-100 ring-sky-300/40`;
  if (band === 'notice') return `${base} bg-amber-500/20 text-amber-50 ring-amber-300/45`;
  return `${base} bg-rose-500/20 text-rose-100 ring-rose-300/45`;
}

function InnerMindInterpretationCriteriaTitle({ compact }: { compact?: boolean }) {
  const main = compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm';
  const badge = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`${main} font-semibold text-violet-300`}>해석 기준</span>
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-violet-400/45 bg-gradient-to-b from-violet-500/20 to-violet-950/55 px-1.5 py-0.5 font-bold tabular-nums leading-none tracking-tight text-violet-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] ring-1 ring-violet-500/30 ${badge}`}
      >
        차이 %
      </span>
    </span>
  );
}

const INNER_MIND_CRITERIA_BAND_ACCENT: Record<InnerMindGapBand, string> = {
  aligned: 'border-l-emerald-400/70 shadow-[inset_0_1px_0_0_rgba(52,211,153,0.12)]',
  mild: 'border-l-sky-400/70 shadow-[inset_0_1px_0_0_rgba(56,189,248,0.1)]',
  notice: 'border-l-amber-400/70 shadow-[inset_0_1px_0_0_rgba(251,191,36,0.1)]',
  urgent: 'border-l-rose-400/75 shadow-[inset_0_1px_0_0_rgba(251,113,133,0.1)]',
};

function innerMindCriteriaPctTone(band: InnerMindGapBand): string {
  return innerMindBandTone(band).split(' ')[0] ?? 'text-slate-200';
}

function InnerMindCriteriaCellShell({
  accentClass,
  compact,
  children,
}: {
  accentClass: string;
  compact?: boolean;
  children: ReactNode;
}) {
  const pad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2';
  return (
    <div
      className={`min-w-0 rounded-lg border border-white/10 border-l-[3px] bg-gradient-to-br from-white/[0.07] via-white/[0.02] to-transparent ring-1 ring-white/[0.06] ${accentClass} ${pad}`}
    >
      {children}
    </div>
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
  const accent = isPlus ? 'border-l-orange-400/75' : 'border-l-sky-400/70';
  const signTone = isPlus ? INNER_MIND_GAP_SIGN_CLASS.plus.onDark : INNER_MIND_GAP_SIGN_CLASS.minus.onDark;
  const parenSize = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const signSize = compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl';
  const label = isPlus ? '속마음(에너지)가 더 큼' : '겉모습(에너지)가 더 큼';

  return (
    <InnerMindCriteriaCellShell accentClass={accent} compact={compact}>
      <p className="flex flex-wrap items-baseline gap-x-1.5 leading-snug [word-break:keep-all]">
        <span
          className={`inline-flex w-[1.15em] shrink-0 items-center justify-center font-mono font-black tabular-nums leading-none ${signSize} ${signTone}`}
          aria-hidden
        >
          {sign}
        </span>
        <span className={`font-semibold text-slate-100 ${parenSize}`}>
          <span className="font-normal text-slate-500">(</span>
          {label}
          <span className="font-normal text-slate-500">)</span>
        </span>
      </p>
    </InnerMindCriteriaCellShell>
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
  const tone = innerMindCriteriaPctTone(rule.band);
  const range = rule.rangeLabel;
  const suffixMatch = range.match(/^(.+?)\s+(이상)$/);

  return (
    <InnerMindCriteriaCellShell accentClass={INNER_MIND_CRITERIA_BAND_ACCENT[rule.band]} compact={compact}>
      <p className="flex flex-wrap items-baseline gap-x-1 leading-snug [word-break:keep-all]">
        {suffixMatch ? (
          <>
            <span className={`font-mono font-bold tabular-nums tracking-tight ${pctSize} ${tone}`}>
              {suffixMatch[1]}
            </span>
            <span className={`ml-0.5 font-semibold text-slate-300 ${compact ? 'text-[10px] sm:text-[11px]' : 'text-xs sm:text-sm'}`}>
              {suffixMatch[2]}
            </span>
          </>
        ) : (
          <span className={`font-mono font-bold tabular-nums tracking-tight ${pctSize} ${tone}`}>{range}</span>
        )}
        <span className={`font-semibold text-slate-100 ${parenSize}`}>
          <span className="font-normal text-slate-500">(</span>
          {rule.label}
          <span className="font-normal text-slate-500">)</span>
        </span>
      </p>
    </InnerMindCriteriaCellShell>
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
      className={`rounded-xl border border-white/10 bg-black/20 p-2 ring-1 ring-violet-500/10 ${stackGap}`}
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
      <ScaleGraphSideCard compact={compact} title={titleNode} titleClassName="text-violet-300">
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
  onSelect,
  onTitleActivate,
  compact = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  detailOpen: boolean;
  onSelect: () => void;
  onTitleActivate: () => void;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'aligned';
  const priority = row.band === 'urgent' || row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN;
  const badgeTone =
    row.band === 'urgent' ? 'priority' : row.band === 'notice' || row.band === 'mild' ? 'caution' : 'neutral';
  const innerMindReadingLines = buildInnerMindReadingLines(
    row.egoId as 'CP' | 'NP' | 'FC' | 'AC',
    row,
  );
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4';
  const titleBlockPad = compact ? 'px-2 py-1.5' : 'px-2.5 py-2 sm:px-3';

  return (
    <li
      id={egoOkInnerMindAnalysisRowId(row.egoId as EgoScaleId)}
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
          <p
            className={`flex flex-wrap items-center gap-x-0 gap-y-0.5 text-slate-100 ${compact ? 'leading-snug' : ''}`}
          >
            <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
              <span className={INNER_MIND_PAIR_ID_CLASS}>{row.egoShort}</span>
              <span className={`font-normal text-slate-400 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
                {row.egoLabel}
              </span>
            </span>
            <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
              ↔
            </span>
            <span className={`${INNER_MIND_PAIR_ID_CLASS} text-fuchsia-200/95`}>{row.okShort}</span>
          </p>
        </button>
        <button
          type="button"
          className={`mt-1.5 w-full cursor-pointer rounded-lg text-left outline-none ring-offset-2 ring-offset-slate-950 focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
            compact ? '' : 'sm:mt-2'
          }`}
          aria-expanded={detailOpen}
          onClick={onSelect}
        >
          <span
            className={`${innerMindMetricStripShell(row.band)} ${compact ? 'text-xs leading-snug' : 'text-sm leading-snug'}`}
          >
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-100">겉({row.egoShort})</span>
                <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
              </span>
              <span className={INNER_MIND_METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-100">속({row.okShort})</span>
                <span className="ml-1 font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
              </span>
              <span className={INNER_MIND_METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
                <span className="text-slate-100">차이(</span>
                <InnerMindGapPctLabel
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onDark"
                  attachSignToValue
                  className="inline-grid grid-cols-[1ch_auto] items-center gap-x-2"
                  valueClassName={`font-semibold tabular-nums ${
                    row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN
                      ? 'text-rose-300'
                      : 'text-emerald-300'
                  }`}
                />
                <span className="text-slate-100">)</span>
              </span>
              <span className={INNER_MIND_METRIC_SEP} aria-hidden>
                ·
              </span>
              <span className={innerMindBandVerdictChip(row.band)}>{row.bandLabel}</span>
          </span>
        </button>

        {detailOpen ? (
        <div
          className={`rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'mt-2 space-y-3 px-2.5 py-2.5' : 'mt-3 space-y-3.5 px-3 py-3'
          }`}
        >
          <div>
            <EgoOkReportInsightSectionLabel tone="summary">한 줄 해석</EgoOkReportInsightSectionLabel>
            <p className={`mt-1.5 ${bodyLead}`}>
              <Plus243KeyText text={row.summary} />
            </p>
          </div>
          {needsCare ? (
            <>
              <div className="border-t border-white/10 pt-2.5">
                <EgoOkReportInsightSectionLabel tone="caution">주의 신호</EgoOkReportInsightSectionLabel>
                <EgoOkReportReadableLines lines={row.watchSignals} compact={compact} />
              </div>
              <div className="border-t border-white/10 pt-2.5">
                <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
                <EgoOkReportReadableLines lines={row.counselPoints} compact={compact} />
              </div>
            </>
          ) : (
            <p className={`mt-1.5 ${bodyLead}`}>
              <Plus243KeyText text={row.counselPoints[0]} />
            </p>
          )}
          <div className="border-t border-white/10 pt-2.5">
            <EgoOkReportInsightSectionLabel tone="summary">속마음 읽기</EgoOkReportInsightSectionLabel>
            <EgoOkReportReadableLines lines={innerMindReadingLines} compact={compact} />
          </div>
        </div>
        ) : null}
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
}: {
  pairs: InnerMindPair[];
  compactTab?: boolean;
}) {
  const rows = useMemo(() => buildInnerMindAnalysisRows(pairs), [pairs]);
  const chartRows = useMemo(() => orderInnerMindChartRowsByPattern(rows), [rows]);
  const analysisRows = useMemo(() => orderInnerMindRowsByGapPct(rows), [rows]);
  const overview = buildInnerMindOverviewSummary(rows);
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
  }, [tabNav, tabNav?.analysisDetailFocus, scrollAnalysisTitleToTop]);

  useEffect(() => {
    if (openedFromDetailLinkRef.current) {
      openedFromDetailLinkRef.current = false;
      return;
    }
    setOpenEgoId(analysisRows[0]?.egoId ?? null);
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
              <EgoOkInnerMindOverviewChart rows={chartRows} />
            </div>
            <div className={`flex min-w-0 w-full flex-1 flex-col ${compactTab ? 'gap-2' : 'gap-2.5'}`}>
              <InnerMindHeroCard compact={compactTab} title="한눈 요약">
                <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                  {overview}
                </p>
              </InnerMindHeroCard>
              <InnerMindHeroCard
                compact={compactTab}
                titleNode={<InnerMindInterpretationCriteriaTitle compact={compactTab} />}
              >
                <InnerMindInterpretationCriteriaGrid compact={compactTab} />
              </InnerMindHeroCard>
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
          <section>
            <div
              ref={analysisTitleRef}
              className={
                compactTab
                  ? 'rounded-xl border border-white/12 bg-gradient-to-br from-sky-500/[0.14] via-slate-900/50 to-black/25 px-2.5 py-2.5 ring-1 ring-sky-400/15'
                  : 'rounded-xl border border-white/12 bg-gradient-to-br from-sky-500/[0.14] via-slate-900/50 to-black/25 px-3.5 py-3.5 sm:px-4 sm:py-4 ring-1 ring-sky-400/15'
              }
            >
              <p className={`font-semibold text-slate-100 ${titleText}`}>속마음 분석</p>
            </div>
            <ol
              className={`divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15 ${
                compactTab ? 'mt-2' : 'mt-3'
              }`}
            >
              {analysisRows.map((row, index) => (
                <InnerMindAnalysisRow
                  key={row.egoId}
                  row={row}
                  index={index}
                  detailOpen={openEgoId === row.egoId}
                  onSelect={() => toggleEgoDetail(row.egoId as EgoScaleId)}
                  onTitleActivate={() => activateEgoFromTitle(row.egoId as EgoScaleId)}
                  compact={compactTab}
                />
              ))}
            </ol>
          </section>
        </ReportInsightBlock>
      </div>
    </>
  );
}
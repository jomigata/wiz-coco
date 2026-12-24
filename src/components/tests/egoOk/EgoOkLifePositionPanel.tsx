'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import EgoOkLifePositionQuadrantChart from '@/components/tests/egoOk/EgoOkLifePositionQuadrantChart';
import type { LifePositionAxisQuickRead } from '@/components/tests/egoOk/EgoOkLifePositionQuickReadCharts';
import {
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
} from '@/components/tests/egoOk/egoOkReportReadable';
import {
  LifePositionExplanationText,
  LifePositionJudgmentBracketRich,
  LifePositionPoleCompoundLabel,
  LifePositionReadableLines,
} from '@/components/tests/egoOk/LifePositionPoleLabelText';
import {
  buildLifePositionAnalysisBundle,
  buildLifePositionOverviewSummary,
  formatLifePositionAxisGapPctVisual,
  LIFE_POSITION_AXIS_GAP_RULES,
  LIFE_POSITION_ZERO_GAP_PCT_VISUAL,
  lifePositionBandTone,
  type LifePositionAnalysisRow,
} from '@/lib/egoOkLifePositionAnalysis';
import type { EgoOkReport } from '@/lib/egoOkScoring';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
};

const METRIC_SEP = 'mx-1.5 shrink-0 text-slate-600/90 select-none';

function lifePositionMetricStripShell(): string {
  return 'flex w-full flex-wrap items-center gap-y-0.5 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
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
        I+−I−(자기) · U+−U−(타인) 긍정·부정 차이 % — 속마음 해석 구간과 동일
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
    const selfPos = lp.selfPoleOkgram === 'I+' || Boolean(lp.selfPoleLabel?.includes('긍정'));
    const otherPos = lp.otherPoleOkgram === 'U+' || Boolean(lp.otherPoleLabel?.includes('긍정'));
    const overallBody = compact ? 'text-sm leading-snug' : 'text-base leading-snug sm:text-lg';
    return (
      <div className={`${lifePositionMetricStripShell()} ${overallBody}`}>
        <span className="inline-flex shrink-0 flex-wrap items-baseline gap-x-1 whitespace-normal sm:whitespace-nowrap">
          <span className="text-slate-400">판정</span>
          <span className="ml-1 font-semibold text-slate-100">
            {lp.judgmentBracket ? (
              <LifePositionJudgmentBracketRich uGap={otherPos ? 1 : -1} iGap={selfPos ? 1 : -1} />
            ) : (
              `「${lp.title}」`
            )}
          </span>
        </span>
        {lp.selfPoleLabel && lp.iAxisGapDisplay != null ? (
          <>
            <span className={METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="font-medium">
                <LifePositionPoleCompoundLabel axis="self" positive={selfPos} />
              </span>
              {lp.selfPoleOkgram ? (
                <span className="ml-0.5 font-mono text-[0.85em] font-semibold text-slate-400">
                  ({lp.selfPoleOkgram})
                </span>
              ) : null}
              <span className="ml-1 font-semibold tabular-nums text-emerald-300">{lp.iAxisGapDisplay}</span>
            </span>
          </>
        ) : null}
        {lp.otherPoleLabel && lp.uAxisGapDisplay != null ? (
          <>
            <span className={METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="font-medium">
                <LifePositionPoleCompoundLabel axis="other" positive={otherPos} />
              </span>
              {lp.otherPoleOkgram ? (
                <span className="ml-0.5 font-mono text-[0.85em] font-semibold text-slate-400">
                  ({lp.otherPoleOkgram})
                </span>
              ) : null}
              <span className="ml-1 font-semibold tabular-nums text-emerald-300">{lp.uAxisGapDisplay}</span>
            </span>
          </>
        ) : null}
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

function LifePositionAnalysisBlock({ row, compact = false }: { row: LifePositionAnalysisRow; compact?: boolean }) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const shellPad = compact ? 'px-2.5 py-2.5 sm:px-3' : 'px-3 py-3 sm:px-4';
  const hasWeakness = row.weaknesses.length > 0;
  const summaryLines =
    row.summaryLines && row.summaryLines.length > 0 ? row.summaryLines : row.summary ? [row.summary] : [];

  return (
    <div
      className={`rounded-xl border border-white/10 bg-black/15 ${shellPad} ${bodyLead}`}
    >
      {row.id !== 'overall' ? (
        <p
          className={`font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
        >
          <span className="text-slate-50">{row.title}</span>
        </p>
      ) : null}
      <div className={row.id === 'overall' ? '' : compact ? 'mt-1.5' : 'mt-2'}>
        <LifePositionMetricStrip row={row} compact={compact} />
      </div>
      <div
        className={`mt-2 rounded-lg border border-white/15 bg-slate-950/45 ${
          compact ? 'space-y-3 px-2.5 py-2.5' : 'space-y-3.5 px-3 py-3'
        }`}
      >
        {summaryLines.length > 0 ? (
          <div>
            <EgoOkReportInsightSectionLabel tone="summary">해석</EgoOkReportInsightSectionLabel>
            <div className={`mt-1.5 space-y-2 ${bodyLead}`}>
              {summaryLines.map((line, idx) => (
                <p key={idx}>
                  <LifePositionExplanationText text={line} />
                </p>
              ))}
            </div>
          </div>
        ) : null}
        <div className={summaryLines.length > 0 ? 'border-t border-white/10 pt-2.5' : ''}>
          <EgoOkReportInsightSectionLabel tone="strengths">장점</EgoOkReportInsightSectionLabel>
          <LifePositionReadableLines lines={row.strengths} compact={compact} />
        </div>
        {hasWeakness ? (
          <div className="border-t border-white/10 pt-2.5">
            <EgoOkReportInsightSectionLabel tone="caution">단점 · 주의</EgoOkReportInsightSectionLabel>
            <LifePositionReadableLines lines={row.weaknesses} compact={compact} />
          </div>
        ) : null}
        <div className="border-t border-white/10 pt-2.5">
          <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
          <LifePositionReadableLines lines={row.counselPoints} compact={compact} />
        </div>
      </div>
    </div>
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
  const analysisBundle = useMemo(() => buildLifePositionAnalysisBundle(report), [report]);
  const analysisBlock = analysisBundle.block;
  const overview = useMemo(
    () => buildLifePositionOverviewSummary(report, analysisBundle),
    [report, analysisBundle],
  );
  const uAxisRow = analysisBundle.uAxis;
  const iAxisRow = analysisBundle.iAxis;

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
  const analysisTitleRef = useRef<HTMLDivElement>(null);

  return (
    <div className="mx-auto w-full max-w-[753px] space-y-2">
      <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
        <div className={`flex w-full flex-col ${compactTab ? 'gap-2' : 'gap-3'}`}>
          <LifePositionHeroCard compact={compactTab} title="한눈 요약">
            <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
              <LifePositionExplanationText text={overview} />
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
            </div>
            <LifePositionAnalysisBlock row={analysisBlock} compact={compactTab} />
          </section>
        </div>
      </ReportInsightBlock>
    </div>
  );
}
'use client';

import type { ReactNode } from 'react';
import { PolarityInsightRich } from '@/components/tests/egoOk/PolarityInsightRich';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  PolarityShareMetricChips,
  PolarityShareRich,
  renderTextWithPolarityShares,
} from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { egoOkReportAccentScaleId } from '@/components/tests/egoOk/egoOkReportTextAccent';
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
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  egogramPolarityBandChipCopy,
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
  '주의 포인트': 'text-rose-300',
};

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

function PolarityCautionThresholdBadge({ compact }: { compact?: boolean }) {
  const text = compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-xs';
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[3px] border border-rose-400/40 bg-rose-950/45 px-1.5 py-0.5 font-bold tabular-nums leading-none text-rose-200 ring-1 ring-rose-500/25 ${text}`}
    >
      부정 41% 이상
    </span>
  );
}

function PolarityCautionEgoChip({ row, compact }: { row: EgogramPolarityRow; compact?: boolean }) {
  const scaleColor = egoOkReportAccentScaleId(row.id);
  const text = compact ? 'text-[11px]' : 'text-xs';
  return (
    <span
      className={`inline-flex items-baseline gap-1 rounded-md border border-white/12 bg-black/25 px-2 py-1 ring-1 ring-white/5 ${text}`}
    >
      <span className="font-bold" style={scaleColor ? { color: scaleColor } : undefined}>
        {row.id}
      </span>
      <PolarityShareRich
        pole="부정"
        pct={row.negativePct}
        raw={row.negativeRaw}
        showScore={false}
        pctClassName="text-sm font-bold"
      />
    </span>
  );
}

function PolarityCautionPointHero({
  alertRows,
  peak,
  compact,
}: {
  alertRows: EgogramPolarityRow[];
  peak: EgogramPolarityRow;
  compact?: boolean;
}) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const peakBand = egogramPolarityBandChipCopy(peak.band);
  const peakBandTone = negativeBandTone(peak.band).split(' ')[0] ?? 'text-slate-200';
  const sortedAlerts = [...alertRows].sort((a, b) => b.negativePct - a.negativePct);

  return (
    <div
      className={`space-y-2.5 rounded-lg border border-rose-500/25 bg-gradient-to-br from-rose-950/35 to-transparent px-2.5 py-2.5 ring-1 ring-rose-500/15 ${
        compact ? '' : 'sm:px-3 sm:py-3'
      }`}
    >
      <div className={`flex flex-wrap items-center gap-2 ${body}`}>
        <PolarityCautionThresholdBadge compact={compact} />
        <span className="text-sm font-bold tabular-nums text-white sm:text-base">{alertRows.length}개 자아</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sortedAlerts.map((row) => (
          <PolarityCautionEgoChip key={row.id} row={row} compact={compact} />
        ))}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 border-t border-white/10 pt-2.5">
        <span className={`text-xs font-medium text-slate-400 ${compact ? '' : 'sm:text-sm'}`}>가장 높음</span>
        <span
          className="text-base font-bold sm:text-lg"
          style={{ color: egoOkReportAccentScaleId(peak.id) ?? '#f8fafc' }}
        >
          {peak.id}
        </span>
        <PolarityShareRich
          pole="부정"
          pct={peak.negativePct}
          raw={peak.negativeRaw}
          pctClassName="text-base font-bold sm:text-lg"
        />
        <span className="text-sm font-black leading-none text-amber-300" aria-hidden>
          →
        </span>
        <span className={`text-sm font-semibold sm:text-base ${peakBandTone}`}>{peakBand.label}</span>
      </div>
    </div>
  );
}

function PolarityCautionPointAllClear({ compact }: { compact?: boolean }) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  return (
    <div
      className={`rounded-lg border border-emerald-500/25 bg-gradient-to-br from-emerald-950/30 to-transparent px-2.5 py-2.5 ring-1 ring-emerald-500/15 ${
        compact ? '' : 'sm:px-3 sm:py-3'
      }`}
    >
      <p className={`${body} m-0 flex flex-wrap items-baseline gap-x-0.5`}>
        <span className="font-semibold text-emerald-200">5자아 모두 </span>
        <span className="text-base font-bold tabular-nums text-emerald-300 sm:text-lg">40%</span>
        <span className={`font-semibold text-emerald-200/90 ${compact ? 'text-xs' : 'text-sm'}`}>이하</span>
      </p>
      <p className={`mt-1.5 text-slate-300 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
        9단계·강점 유지를 중심으로 보면 됩니다.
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
      {renderTextWithPolarityShares(text, (chunk, key) => (
        <Plus243KeyText key={key} text={chunk} />
      ))}
    </p>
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
  compact = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  scale: EgoOkScaleScore;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'within40';
  const priority = ['51-55', '56-60', 'over60'].includes(row.band);
  const badgeTone = priority ? 'priority' : needsCare ? 'caution' : 'neutral';
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4';

  return (
    <li
      className={`flex items-start border-t border-white/10 first:border-t-0 ${rowPad} ${
        priority ? 'bg-rose-950/15' : needsCare ? 'bg-white/[0.03]' : ''
      }`}
    >
      <EgoOkScaleOrdinalBadge n={index + 1} tone={badgeTone} compact={compact} />
      <div className={`min-w-0 flex-1 ${bodyLead}`}>
        <p className={`font-semibold text-slate-100 ${compact ? 'text-sm leading-snug' : 'text-sm sm:text-base'}`}>
          {row.id}
          <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
        </p>
        <PolarityShareMetricChips
          compact={compact}
          positivePct={row.positivePct}
          negativePct={row.negativePct}
          positiveRaw={scale.positiveRaw}
          negativeRaw={scale.negativeRaw}
          negativeBand={row.band}
        />

        <div
          className={`rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'mt-2 px-2.5 py-2.5' : 'mt-3 px-3 py-3'
          }`}
        >
          <PolarityReadingSubsections scaleId={row.id as EgoScaleId} scale={scale} compact={compact} />
        </div>
      </div>
    </li>
  );
}

function orderPolarityRows(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  return EGO_SCALE_PATTERN_ORDER.flatMap((id) => (byId[id] ? [byId[id]!] : []));
}

export default function EgoOkEgogramPolarityPanel({
  egogram,
  compactTab = false,
}: {
  egogram: EgoOkScaleScore[];
  compactTab?: boolean;
}) {
  const scaleById = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const rows = orderPolarityRows(buildEgogramPolarityRows(egogram));
  const overview = buildEgogramPolarityOverviewSummary(egogram);
  const alertRows = rows.filter((row) => row.band !== 'within40');
  const peak = [...rows].sort((a, b) => b.negativePct - a.negativePct)[0];
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;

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
              <EgoOkEgogramPolarityOverviewChart rows={rows} />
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
              {alertRows.length > 0 && peak ? (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <PolarityCautionPointHero alertRows={alertRows} peak={peak} compact={compactTab} />
                </PolarityInsightCard>
              ) : (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <PolarityCautionPointAllClear compact={compactTab} />
                </PolarityInsightCard>
              )}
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
            <section className={compactTab ? 'space-y-1.5' : 'space-y-3'}>
              <p className={`${compactTab ? 'mb-1' : 'mb-2'} font-semibold text-slate-100 ${titleText}`}>
                자아별 부정성 분석
              </p>
              <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
                {rows.map((row, index) => (
                  <EgoPolarityAnalysisRow
                    key={row.id}
                    row={row}
                    index={index}
                    scale={scaleById[row.id]!}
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
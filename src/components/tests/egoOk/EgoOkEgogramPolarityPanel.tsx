'use client';

import type { ReactNode } from 'react';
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
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  negativeBandTextClass,
  polarityBandRowSurface,
  polarityBandSpectrumFill,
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
  '해석 기준': 'text-violet-300',
  '주의 포인트': 'text-rose-300',
};

function PolarityInterpretationCriteriaLadder({ compact }: { compact?: boolean }) {
  const rowPad = compact ? 'px-2 py-1' : 'px-2.5 py-1.5';
  const pctText = compact ? 'text-xs' : 'text-sm';
  const labelText = compact ? 'text-xs' : 'text-sm';
  const arrowSize = compact ? 'text-sm' : 'text-base';
  const gap = compact ? 'space-y-1' : 'space-y-1.5';

  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-2 ring-1 ring-white/5 sm:p-2.5">
      <p
        aria-hidden
        className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500"
      >
        <span>낮음</span>
        <span className="normal-case text-slate-400">부정 % 구간</span>
        <span>높음</span>
      </p>
      <div
        role="img"
        aria-label="부정 비율 6단계 구간 스펙트럼"
        className={`mb-2.5 flex overflow-hidden rounded-full ring-1 ring-white/15 ${compact ? 'h-1.5' : 'h-2'}`}
      >
        {EGOGRAM_POLARITY_INTERPRETATION_RULES.map((rule) => (
          <span
            key={rule.band}
            className={`min-w-0 flex-1 ${polarityBandSpectrumFill(rule.band)}`}
            title={`${rule.negativePctRange} ${rule.label}`}
          />
        ))}
      </div>
      <ul className={`${gap} m-0 list-none p-0`}>
        {EGOGRAM_POLARITY_INTERPRETATION_RULES.map((rule) => (
          <li
            key={rule.band}
            className={`flex items-center gap-2 rounded-lg ring-1 ${rowPad} ${polarityBandRowSurface(rule.band)}`}
          >
            <span
              className={`shrink-0 font-mono font-bold tabular-nums ${pctText} ${negativeBandTextClass(rule.band)}`}
            >
              {rule.negativePctRange}
            </span>
            <span
              aria-hidden
              className={`shrink-0 font-black leading-none text-amber-300/95 ${arrowSize}`}
            >
              →
            </span>
            <span className={`min-w-0 flex-1 font-semibold text-slate-100 ${labelText}`}>
              {rule.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PolarityInsightCard({
  title,
  children,
  compact = false,
}: {
  title: string;
  children: ReactNode;
  compact?: boolean;
}) {
  const titleClass = POLARITY_CARD_TITLE[title] ?? 'text-slate-300';
  return (
    <ScaleGraphSideCard compact={compact} title={title} titleClassName={titleClass}>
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
              <PolarityInsightCard compact={compactTab} title="해석 기준">
                <PolarityInterpretationCriteriaLadder compact={compactTab} />
              </PolarityInsightCard>
              {alertRows.length > 0 && peak ? (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                    <PolarityInsightRich
                      text={`부정 41% 이상 ${alertRows.length}개 자아 · 가장 높음 ${peak.id} ${peak.negativePct}%`}
                    />
                  </p>
                </PolarityInsightCard>
              ) : (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                    <PolarityInsightRich text="5자아 모두 부정 40% 이하 — 9단계·강점 유지를 중심으로 보면 됩니다." />
                  </p>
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
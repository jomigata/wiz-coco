'use client';

import type { ReactNode } from 'react';
import { PolarityInsightRich } from '@/components/tests/egoOk/PolarityInsightRich';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { PolarityShareRich } from '@/components/tests/egoOk/egoOkPolarityShareRich';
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
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';

const POLARITY_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
  '해석 기준': 'text-violet-300',
  '주의 포인트': 'text-rose-300',
};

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

const POLARITY_SECTION_LABEL: Record<'strengths' | 'caution' | 'remedy', string> = {
  strengths: 'text-emerald-200',
  caution: 'text-amber-200',
  remedy: 'text-indigo-200',
};

function PolaritySectionLabel({
  tone,
  children,
}: {
  tone: keyof typeof POLARITY_SECTION_LABEL;
  children: ReactNode;
}) {
  return (
    <p className={`text-xs font-semibold tracking-wide ${POLARITY_SECTION_LABEL[tone]}`}>{children}</p>
  );
}

/** list-inside 대신 — 긴 문장 줄바꿈·들여쓰기 정렬 */
function PolarityDetailLines({ lines, compact = false }: { lines: string[]; compact?: boolean }) {
  const body =
    'text-sm text-slate-100 [word-break:keep-all] ' + (compact ? 'leading-snug' : 'leading-relaxed');
  return (
    <ul className={`mt-1.5 space-y-2 ${body}`}>
      {lines.map((line) => (
        <li key={line.slice(0, 36)} className="flex gap-2.5">
          <span
            aria-hidden
            className={`h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300/85 ${compact ? 'mt-[0.45rem]' : 'mt-2'}`}
          />
          <span className="min-w-0 flex-1">{line}</span>
        </li>
      ))}
    </ul>
  );
}

function cautionLinesForRow(row: EgogramPolarityRow): string[] {
  if (row.band === 'within40') {
    return row.cautions[0] ? [row.cautions[0]] : [];
  }
  return row.cautions.filter((line) => !/^부정 \d+%/.test(line) && !line.includes('5지선다'));
}

function EgoPolarityAnalysisRow({
  row,
  index,
  compact = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'within40';
  const priority = ['51-55', '56-60', 'over60'].includes(row.band);
  const badgeTone = priority ? 'priority' : needsCare ? 'caution' : 'neutral';
  const cautionLines = cautionLinesForRow(row);
  const bodyLead = compact ? 'text-sm leading-snug text-slate-300' : 'text-sm leading-relaxed text-slate-300 sm:text-[15px]';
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
          <span className={`ml-2 text-xs font-semibold ${negativeBandTone(row.band)}`}>{row.bandLabel}</span>
        </p>
        <p className={`text-xs text-slate-400 ${compact ? 'mt-0.5 leading-snug' : 'mt-1 sm:text-sm'}`}>
          긍정 <span className="font-medium text-sky-300/90 tabular-nums">{row.positivePct}%</span>
          <span className="text-slate-600"> · </span>
          <PolarityShareRich pole="부정" pct={row.negativePct} raw={row.negativeRaw} showScore={false} />
        </p>

        <div
          className={`rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'mt-2 space-y-2.5 px-2.5 py-2.5' : 'mt-3 space-y-3 px-3 py-3'
          }`}
        >
          <div>
            <PolaritySectionLabel tone="strengths">긍정 기능</PolaritySectionLabel>
            <PolarityDetailLines lines={row.strengths} compact={compact} />
          </div>
          {needsCare ? (
            <>
              <div className="border-t border-white/10 pt-2.5">
                <PolaritySectionLabel tone="caution">주의 신호</PolaritySectionLabel>
                <PolarityDetailLines lines={cautionLines} compact={compact} />
              </div>
              <div className="border-t border-white/10 pt-2.5">
                <PolaritySectionLabel tone="remedy">대책</PolaritySectionLabel>
                <PolarityDetailLines lines={row.remedies} compact={compact} />
              </div>
            </>
          ) : (
            <p
              className={
                compact
                  ? 'mt-1.5 text-sm leading-snug text-slate-100 [word-break:keep-all]'
                  : 'mt-1.5 text-sm leading-relaxed text-slate-100 [word-break:keep-all]'
              }
            >
              {cautionLines[0]}
            </p>
          )}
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
                <PolarityInsightRich text={overview} />
              </PolarityInsightCard>
              <PolarityInsightCard compact={compactTab} title="해석 기준">
                <PolarityInsightRich text="부정 40% 이하가 권장이며, 41%부터 구간별 주의·대책 강도가 높아집니다. 특히 51% 이상은 '강한 주의'가 요청됩니다." />
              </PolarityInsightCard>
              {alertRows.length > 0 && peak ? (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <PolarityInsightRich
                    text={`부정 41% 이상 ${alertRows.length}개 자아 · 가장 높음 ${peak.id} ${peak.negativePct}%`}
                  />
                </PolarityInsightCard>
              ) : (
                <PolarityInsightCard compact={compactTab} title="주의 포인트">
                  <PolarityInsightRich text="5자아 모두 부정 40% 이하 — 9단계·강점 유지를 중심으로 보면 됩니다." />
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
                  <EgoPolarityAnalysisRow key={row.id} row={row} index={index} compact={compactTab} />
                ))}
              </ol>
            </section>
          </div>
        </ReportInsightBlock>
      </div>
    </>
  );
}
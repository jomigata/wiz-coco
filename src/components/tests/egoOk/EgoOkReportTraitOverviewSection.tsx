'use client';

import { Plus243ScaleEntryGlyph } from '@/components/tests/egoOk/Plus243Display';
import { Pattern243TraitOverviewStrip } from '@/components/tests/egoOk/pattern243PlusLead';
import { Plus243FocusChart } from '@/components/tests/egoOk/Plus243FocusChart';
import { LABEL_PLUS243_PATTERN, type Plus243ScaleEntry } from '@/lib/egogram243Plus';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { TraitOverviewKeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportAccentBody,
} from '@/components/tests/egoOk/egoOkReportReadable';
import {
  buildIntegratedTraitSections,
  TRAIT_OVERVIEW_FINAL_BLOCK_LABELS,
} from '@/lib/egoOkTraitOverviewSummary';
import type { EgoOkReport, EgoOkScaleScore } from '@/lib/egoOkScoring';

const TRAIT_TAB_SHELL = 'mx-auto w-full max-w-[753px]';

/** 종합 해석 탭 막대 그래프와 동일 — 탭 1 우측(그래프만) */
function TraitOverviewEgogramBarChart({ egogram }: { egogram: EgoOkReport['egogram'] }) {
  return (
    <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-center sm:mx-0">
      <Plus243FocusChart egogram={egogram} focusIds={[]} uniform showBandLegend={false} />
    </div>
  );
}

function TraitScalePlus243Meta({
  plusEntry,
  raw,
}: {
  plusEntry: Plus243ScaleEntry;
  raw: number;
}) {
  return (
    <span
      className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-md border border-sky-300/25 bg-sky-400/12 px-2 py-1 text-[10px] font-medium leading-snug text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-sky-400/20 sm:gap-x-2 sm:text-[11px]"
      title={`${LABEL_PLUS243_PATTERN} ${plusEntry.tier.label} · ${plusEntry.tier.stage}단계 · ${raw}점`}
    >
      <span className="text-slate-400">{LABEL_PLUS243_PATTERN}</span>
      <span className="inline-flex items-baseline gap-1 border-l border-sky-300/20 pl-1.5 sm:pl-2">
        <Plus243ScaleEntryGlyph
          entry={plusEntry}
          exponentSize="sm"
          colorLetterByStage
          exponentOnDarkPanel
          letterClassName="text-sm font-bold"
        />
        <span className="tabular-nums font-semibold text-sky-200">{plusEntry.tier.stage}단계</span>
        <span className="text-slate-500" aria-hidden>
          ·
        </span>
        <span className="tabular-nums font-semibold text-slate-100">{raw}점</span>
      </span>
    </span>
  );
}

function TraitScaleOrdinal({ n }: { n: number }) {
  return (
    <span
      className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/[0.12] bg-[#374151] text-[10px] font-bold leading-none text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.35),0_1px_4px_rgba(0,0,0,0.25)]"
      aria-hidden
    >
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,transparent_55%)]" />
      <span className="relative">{n}</span>
    </span>
  );
}

/** 자아별 설명 문단 — 상담 포인트·ScaleNoteLine과 동일 다이아몬드 */
function TraitNarrativeParagraph({ text }: { text: string }) {
  return (
    <div className="flex gap-1.5 text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
      <span
        aria-hidden
        className="mt-[0.35rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-sky-200/80 sm:mt-[0.4rem]"
      />
      <p className="min-w-0 flex-1">
        <EgoOkReportAccentBody text={text} compact />
      </p>
    </div>
  );
}

/** 243+ · 이고 막대 · 장점·단점 (4. 종합 해석 탭 상단) */
export function EgoOkReportTraitOverviewHeadBlock({
  report,
  peakEgograms,
  lowEgograms,
}: {
  report: EgoOkReport;
  peakEgograms: EgoOkScaleScore[];
  lowEgograms: EgoOkScaleScore[];
}) {
  const { overviewBlocks } = buildIntegratedTraitSections(report, peakEgograms, lowEgograms);

  return (
    <ReportInsightBlock
      compact
      tone="indigo"
      className="!py-2.5"
      title={
        <span className="text-sm font-bold tracking-tight sm:text-base">전체적인 성격특성</span>
      }
    >
      <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="rounded-lg bg-white/5 px-3 py-2.5 ring-1 ring-white/10 sm:px-3.5 sm:py-3">
            <Pattern243TraitOverviewStrip plus={report.pattern243Plus} />
          </div>
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {([overviewBlocks.strengths, overviewBlocks.weaknesses] as const).map((paragraph, index) => (
              <div key={index} className="space-y-1">
                <p
                  className={`text-xs font-semibold tracking-wide sm:text-sm ${
                    index === 0 ? 'text-emerald-200/95' : 'text-amber-200/95'
                  }`}
                >
                  {TRAIT_OVERVIEW_FINAL_BLOCK_LABELS[index]}
                </p>
                <p className={EGO_OK_REPORT_READABLE_BODY_COMPACT}>
                  <TraitOverviewKeyText text={paragraph} />
                </p>
              </div>
            ))}
          </div>
        </div>
        <TraitOverviewEgogramBarChart egogram={report.egogram} />
      </div>
    </ReportInsightBlock>
  );
}

/** 자아별 CP~AC 설명 목록 */
export function EgoOkReportTraitOverviewByScaleBlock({
  report,
  peakEgograms,
  lowEgograms,
}: {
  report: EgoOkReport;
  peakEgograms: EgoOkScaleScore[];
  lowEgograms: EgoOkScaleScore[];
}) {
  const integrated = buildIntegratedTraitSections(report, peakEgograms, lowEgograms);

  return (
    <ReportInsightBlock
      compact
      tone="sky"
      title={<span className="text-sm font-bold tracking-tight sm:text-base">자아별 성격특성</span>}
    >
        <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {integrated.scaleBlocks.map((block, index) => (
            <li
              key={block.id}
              className="flex items-start gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3"
            >
              <TraitScaleOrdinal n={index + 1} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-tight sm:text-sm">
                  <span className="font-semibold text-white">{block.title}</span>
                  <TraitScalePlus243Meta plusEntry={block.plusEntry} raw={block.raw} />
                </p>
                <div className="space-y-2">
                  {block.narrative.body
                    .split(/\n\n+/)
                    .filter((paragraph) => paragraph.trim())
                    .map((paragraph, paragraphIndex) => (
                      <TraitNarrativeParagraph key={paragraphIndex} text={paragraph} />
                    ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
    </ReportInsightBlock>
  );
}

export default function EgoOkReportTraitOverviewSection({
  report,
  peakEgograms,
  lowEgograms,
}: {
  report: EgoOkReport;
  peakEgograms: EgoOkScaleScore[];
  lowEgograms: EgoOkScaleScore[];
  formLabel: string;
}) {
  return (
    <div className={`flex flex-col gap-3 ${TRAIT_TAB_SHELL}`}>
      <EgoOkReportTraitOverviewByScaleBlock
        report={report}
        peakEgograms={peakEgograms}
        lowEgograms={lowEgograms}
      />
    </div>
  );
}
'use client';

import { Pattern243PlusCode } from '@/components/tests/egoOk/Plus243Display';
import { Pattern243PlusInline, Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  Plus243ChartPatternAlphabetStrip,
  Plus243FocusChart,
} from '@/components/tests/egoOk/Plus243FocusChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportAccentBody,
} from '@/components/tests/egoOk/egoOkReportReadable';
import {
  buildIntegratedTraitSections,
  formatEnergyLineWith243Plus,
} from '@/lib/egoOkTraitOverviewSummary';
import type { EgoOkReport, EgoOkScaleScore } from '@/lib/egoOkScoring';

const TRAIT_TAB_SHELL = 'mx-auto w-full max-w-[753px]';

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

export default function EgoOkReportTraitOverviewSection({
  report,
  peakEgograms,
  lowEgograms,
  formLabel,
}: {
  report: EgoOkReport;
  peakEgograms: EgoOkScaleScore[];
  lowEgograms: EgoOkScaleScore[];
  formLabel: string;
}) {
  const patternLine = report.pattern243.basicPattern?.trim();
  const integrated = buildIntegratedTraitSections(report);

  return (
    <div className={`flex flex-col gap-3 ${TRAIT_TAB_SHELL}`}>
      <ReportInsightBlock
        compact
        tone="indigo"
        className="!py-2.5"
        title={
          <span className="text-sm font-bold tracking-tight sm:text-base">전체적인 성격특성</span>
        }
      >
        <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="min-w-0 flex-1 space-y-2 rounded-lg bg-white/5 px-3 py-3 ring-1 ring-white/10 sm:py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-200/90">
              243+ 플러스 패턴
            </p>
            <Pattern243PlusLead
              plus={report.pattern243Plus}
              patternCode={report.patternCode}
              theme="dark"
              exponentSize="lg"
            />
            <div className="pt-1">
              <Pattern243PlusCode
                plus={report.pattern243Plus}
                className="text-base font-semibold tracking-wide text-white"
                letterClassName="!text-base font-semibold leading-none"
                colorLetterByStage
                exponentOnDarkPanel
                exponentSize="sm"
              />
            </div>
            {patternLine ? (
              <p className={`${EGO_OK_REPORT_READABLE_BODY_COMPACT} text-slate-200`}>{patternLine}</p>
            ) : null}
            {formLabel && formLabel !== '—' ? (
              <p className="text-sm text-slate-400">{formLabel}</p>
            ) : null}
          </div>
          <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-center gap-2 sm:mx-0">
            <Plus243FocusChart egogram={report.egogram} focusIds={[]} uniform />
            <Plus243ChartPatternAlphabetStrip egogram={report.egogram} />
          </div>
        </div>
        <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
          <p className={EGO_OK_REPORT_READABLE_BODY_COMPACT}>
            <span className="font-semibold text-slate-100">에너지 사용 </span>
            <span className="text-slate-200">{formatEnergyLineWith243Plus(peakEgograms, lowEgograms)}</span>
            <span className="mt-1.5 block">
              <Pattern243PlusInline
                plus={report.pattern243Plus}
                patternCode={report.patternCode}
                prefix="243+"
                theme="dark"
              />
            </span>
          </p>
          <p className={EGO_OK_REPORT_READABLE_BODY_COMPACT}>
            <span className="font-semibold text-slate-100">인생태도 </span>
            <span className="text-indigo-200">{report.lifePosition.kind}</span>
            <span className="text-slate-500"> — </span>
            <span className="text-slate-200">{report.lifePosition.summary}</span>
          </p>
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        compact
        tone="sky"
        title={<span className="text-sm font-bold tracking-tight sm:text-base">종합 성격특성</span>}
      >
        <p className={`mb-3 ${EGO_OK_REPORT_READABLE_BODY_COMPACT}`}>
          <EgoOkReportAccentBody text={integrated.contour} compact />
        </p>
        <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {integrated.scaleBlocks.map((block, index) => (
            <li
              key={block.id}
              className="flex items-start gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3"
            >
              <TraitScaleOrdinal n={index + 1} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-semibold leading-tight text-white sm:text-sm">{block.title}</p>
                <p className="text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
                  {block.trait}
                </p>
                <p className="text-xs leading-snug text-slate-300 sm:text-sm">
                  <span className="font-semibold text-emerald-300">잘 쓰일 때 </span>
                  {block.strength || '—'}
                </p>
                <p className="text-xs leading-snug text-slate-300 sm:text-sm">
                  <span className="font-semibold text-amber-300">주의할 때 </span>
                  {block.caution || '—'}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className={`mt-3 ${EGO_OK_REPORT_READABLE_BODY_COMPACT}`}>
          <EgoOkReportAccentBody text={integrated.composite} compact />
        </p>
        {integrated.dynamics.length > 0 ? (
          <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-slate-300">
            {integrated.dynamics.map((line) => (
              <li key={line.slice(0, 36)}>
                <EgoOkReportAccentBody text={line} compact />
              </li>
            ))}
          </ul>
        ) : null}
      </ReportInsightBlock>
    </div>
  );
}
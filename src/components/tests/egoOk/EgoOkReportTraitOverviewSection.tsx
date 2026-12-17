'use client';

import { Pattern243PlusInline, Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  buildIntegratedTraitSections,
  formatEnergyLineWith243Plus,
} from '@/lib/egoOkTraitOverviewSummary';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { EGO_OK_REPORT_READABLE_BODY } from '@/components/tests/egoOk/egoOkReportReadable';
import type { EgoOkReport, EgoOkScaleScore } from '@/lib/egoOkScoring';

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
    <div className="space-y-5">
      <div className="rounded-xl bg-violet-500/10 px-4 py-4 ring-1 ring-violet-400/25 sm:px-5 sm:py-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/90">243+ 플러스</p>
        <p className="mt-2">
          <Pattern243PlusLead
            plus={report.pattern243Plus}
            patternCode={report.patternCode}
            theme="dark"
            exponentSize="lg"
          />
        </p>
        {patternLine ? (
          <p className={`mt-3 ${EGO_OK_REPORT_READABLE_BODY}`}>
            <Plus243KeyText text={patternLine} />
          </p>
        ) : null}
        {formLabel && formLabel !== '—' ? (
          <p className="mt-2 text-sm text-slate-400">{formLabel}</p>
        ) : null}
      </div>

      <p className="text-base leading-relaxed text-slate-200 sm:text-[17px]">
        <strong className="font-semibold text-white">에너지 사용</strong>{' '}
        <span className="text-slate-300">{formatEnergyLineWith243Plus(peakEgograms, lowEgograms)}</span>
        <span className="mt-2 block sm:mt-0 sm:inline">
          <Pattern243PlusInline
            plus={report.pattern243Plus}
            patternCode={report.patternCode}
            prefix="243+"
            theme="dark"
            className="sm:ml-2"
          />
        </span>
      </p>

      <p className="text-base leading-relaxed text-slate-200 sm:text-[17px]">
        <strong className="font-semibold text-white">인생태도</strong>{' '}
        <span className="text-indigo-200">{report.lifePosition.kind}</span>
        <span className="text-slate-400"> — </span>
        <span className={EGO_OK_REPORT_READABLE_BODY}>
          <Plus243KeyText text={report.lifePosition.summary} />
        </span>
      </p>

      <div className="rounded-xl bg-black/25 p-4 ring-1 ring-white/10 sm:p-5">
        <p className="text-sm font-bold uppercase tracking-wide text-indigo-300/90">종합 성격특성</p>
        <p className={`mt-3 ${EGO_OK_REPORT_READABLE_BODY}`}>
          <Plus243KeyText text={integrated.contour} />
        </p>
        <ul className="mt-4 space-y-3">
          {integrated.scaleBlocks.map((b) => (
            <li
              key={b.id}
              className="rounded-lg bg-white/5 px-3 py-3 ring-1 ring-white/10 sm:px-4 sm:py-3.5"
            >
              <p className="text-base font-bold text-white">{b.title}</p>
              <p className={`mt-2 ${EGO_OK_REPORT_READABLE_BODY}`}>
                <Plus243KeyText text={b.trait} />
              </p>
              <p className={`mt-2 ${EGO_OK_REPORT_READABLE_BODY}`}>
                <span className="font-semibold text-emerald-300">잘 쓰일 때</span>{' '}
                <Plus243KeyText text={b.strength || '—'} />
              </p>
              <p className={`mt-1 ${EGO_OK_REPORT_READABLE_BODY}`}>
                <span className="font-semibold text-amber-300">주의할 때</span>{' '}
                <Plus243KeyText text={b.caution || '—'} />
              </p>
            </li>
          ))}
        </ul>
        <p className={`mt-4 ${EGO_OK_REPORT_READABLE_BODY}`}>
          <Plus243KeyText text={integrated.composite} />
        </p>
        {integrated.dynamics.length > 0 ? (
          <ul className={`mt-3 list-inside list-disc space-y-1.5 ${EGO_OK_REPORT_READABLE_BODY}`}>
            {integrated.dynamics.map((line) => (
              <li key={line.slice(0, 36)}>
                <Plus243KeyText text={line} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
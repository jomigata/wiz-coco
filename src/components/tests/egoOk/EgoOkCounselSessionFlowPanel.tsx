'use client';

import type { CounselSessionFlowStep } from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';

const URGENCY_BADGE: Record<CounselSessionFlowStep['urgency'], string> = {
  high: 'border-rose-400/40 bg-rose-500/15 text-rose-100',
  medium: 'border-amber-400/35 bg-amber-500/12 text-amber-100',
  routine: 'border-white/15 bg-white/[0.04] text-slate-300',
};

const URGENCY_LABEL: Record<CounselSessionFlowStep['urgency'], string> = {
  high: '우선',
  medium: '다음',
  routine: '진행',
};

function FlowStepCard({ step }: { step: CounselSessionFlowStep }) {
  const nav = useEgoOkReportTabNav();
  const scaleName = step.relatedScaleId ? EGO_ENERGY_DISPLAY_NAMES[step.relatedScaleId] : null;

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-sm ring-1 ring-white/5 sm:p-5">
      <header className="flex flex-wrap items-start gap-2 gap-y-1 border-b border-white/10 pb-3">
        <span className="font-mono text-lg font-extrabold tabular-nums text-violet-300">{step.order}.</span>
        <div className="min-w-0 flex-1">
          <h4 className="text-base font-bold leading-snug text-white sm:text-lg">{step.title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.topic}</p>
        </div>
        <span
          className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${URGENCY_BADGE[step.urgency]}`}
        >
          {URGENCY_LABEL[step.urgency]}
        </span>
      </header>

      <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300">
        {step.prompts.map((p) => (
          <li key={p.slice(0, 48)}>{p}</li>
        ))}
      </ul>

      {step.relatedTabId && nav ? (
        <button
          type="button"
          className="mt-3 text-left text-xs font-medium text-violet-300/90 underline-offset-2 hover:text-violet-200 hover:underline"
          onClick={() => {
            if (step.relatedScaleId && (step.relatedTabId === 'polarity' || step.relatedTabId === 'inner')) {
              nav.openAnalysisDetail(step.relatedTabId, step.relatedScaleId);
            }
            nav.selectTab(step.relatedTabId!);
          }}
        >
          {scaleName ? `${step.relatedScaleId} · ` : ''}
          상세 탭으로 이동
        </button>
      ) : null}
    </article>
  );
}

export function EgoOkCounselSessionFlowPanel({ report }: { report: EgoOkReport }) {
  const flow = buildEgoOkCounselSessionFlow(report);

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-slate-400">{flow.lead}</p>
      <ol className="space-y-3">
        {flow.steps.map((step) => (
          <li key={step.order}>
            <FlowStepCard step={step} />
          </li>
        ))}
      </ol>
    </div>
  );
}
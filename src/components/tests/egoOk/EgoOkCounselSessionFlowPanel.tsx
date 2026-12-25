'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CounselSessionFlowStep } from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
import {
  counselFlowDetailViewLabel,
  EgoOkCounselFlowStepDetailEmbed,
  type EgoOkCounselFlowEmbedContext,
} from '@/components/tests/egoOk/EgoOkCounselFlowStepDetailEmbed';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  CounselFlowPromptBlock,
  CounselFlowTopicLine,
} from '@/components/tests/egoOk/CounselFlowStepRichText';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

function stepClipboardText(step: CounselSessionFlowStep): string {
  const lines = [
    `${step.order}. ${step.title}`,
    step.topic,
    ...step.prompts,
  ];
  return lines.join('\n');
}

function FlowStepCard({
  step,
  report,
  embed,
  detailOpen,
  onToggleDetail,
}: {
  step: CounselSessionFlowStep;
  report: EgoOkReport;
  embed: EgoOkCounselFlowEmbedContext;
  detailOpen: boolean;
  onToggleDetail: () => void;
}) {
  const detailLabel = counselFlowDetailViewLabel(step.relatedTabId, step.relatedScaleId);
  const canDetail = Boolean(detailLabel && step.relatedTabId);
  const topicVariant =
    step.topicKind === 'life'
      ? 'life'
      : step.topicKind === 'scale'
        ? 'scale'
        : step.topicKind === 'validity'
          ? 'validity'
          : 'default';

  const copyStep = useCallback(async () => {
    const text = stepClipboardText(step);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
  }, [step]);

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-sm ring-1 ring-white/5 sm:p-5">
      <header className="flex flex-wrap items-start gap-2 gap-y-1 border-b border-white/10 pb-3">
        <span className="font-mono text-lg font-extrabold tabular-nums text-violet-300">{step.order}.</span>
        <div className="min-w-0 flex-1">
          <h4 className="text-base font-bold leading-snug text-white sm:text-lg">{step.title}</h4>
        </div>
        <button
          type="button"
          onClick={() => void copyStep()}
          className="shrink-0 rounded-md border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-200 transition hover:border-violet-400/35 hover:bg-violet-500/10 hover:text-violet-100"
        >
          복사
        </button>
      </header>

      <div className="mt-2">
        <CounselFlowTopicLine text={step.topic} variant={topicVariant} />
      </div>

      <CounselFlowPromptBlock
        prompts={step.prompts}
        lifeTone={step.topicKind === 'life' || step.relatedTabId === 'ok-life'}
        onActivate={canDetail ? onToggleDetail : undefined}
      />

      {canDetail && detailOpen ? (
        <div className="mt-3">
          <p className="mb-2 text-[11px] font-medium text-violet-300/90">{detailLabel}</p>
          <EgoOkCounselFlowStepDetailEmbed
            report={report}
            tabId={step.relatedTabId!}
            scaleId={step.relatedScaleId}
            embedScope={step.embedScope}
            {...embed}
          />
        </div>
      ) : null}
    </article>
  );
}

function SupplementBlock({
  title,
  resultBrief,
  positiveMessage,
}: {
  title: string;
  resultBrief: string;
  positiveMessage: string;
}) {
  return (
    <article className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 sm:p-5">
      <h4 className="text-sm font-bold text-slate-100 sm:text-base">{title}</h4>
      <p className="mt-2 text-sm font-semibold text-sky-200/95 sm:text-base">
        <Plus243KeyText text={resultBrief} />
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        <Plus243KeyText text={positiveMessage} />
      </p>
    </article>
  );
}

export function EgoOkCounselSessionFlowPanel({
  report,
  embed,
}: {
  report: EgoOkReport;
  embed: EgoOkCounselFlowEmbedContext;
}) {
  const flow = buildEgoOkCounselSessionFlow(report);
  const tabNav = useEgoOkReportTabNav();
  const [openOrder, setOpenOrder] = useState<number | null>(null);

  useEffect(() => {
    tabNav?.setCounselFlowOpenStep(openOrder);
  }, [openOrder, tabNav]);

  useEffect(() => {
    const restore = tabNav?.consumeCounselFlowRestore();
    if (restore != null) {
      setOpenOrder(restore);
    }
  }, [tabNav, tabNav?.pendingCounselFlowRestore]);

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-slate-400">{flow.lead}</p>
      <ol className="space-y-3">
        {flow.steps.map((step) => (
          <li key={step.order}>
            <FlowStepCard
              step={step}
              report={report}
              embed={embed}
              detailOpen={openOrder === step.order}
              onToggleDetail={() =>
                setOpenOrder((prev) => (prev === step.order ? null : step.order))
              }
            />
          </li>
        ))}
      </ol>

      {flow.supplements.length > 0 ? (
        <section className="space-y-3 border-t border-white/10 pt-4">
          <h3 className="text-sm font-semibold text-slate-200 sm:text-base">
            이번 순서에 넣지 않은 측도 — 내담자에게 전할 긍정 메시지
          </h3>
          <div className="space-y-3">
            {flow.supplements.map((block) => (
              <SupplementBlock key={block.title} {...block} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  egoOkCounselFlowStepElementId,
  scrollEgoScaleSummaryTitleToPanelTop,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
  type EgoOkCounselFlowScrollTarget,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type {
  CounselSessionFlowStep,
  CounselSessionFlowUrgency,
} from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
import {
  EgoOkCounselFlowStepDetailEmbed,
  type EgoOkCounselFlowEmbedContext,
} from '@/components/tests/egoOk/EgoOkCounselFlowStepDetailEmbed';

function DetailToggleChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function parseCounselFlowTopic(topic: string): { primary: string; secondary: string | null } {
  const trimmed = topic.trim();
  const parenEnd = trimmed.match(/^(.+?)\s*(\([^)]+\))\s*$/);
  if (parenEnd) {
    return { primary: parenEnd[1]!.trim(), secondary: parenEnd[2]!.trim() };
  }
  if (trimmed.includes(' · ')) {
    const idx = trimmed.indexOf(' · ');
    return {
      primary: trimmed.slice(0, idx).trim(),
      secondary: trimmed.slice(idx + 3).trim(),
    };
  }
  return { primary: trimmed, secondary: null };
}

function counselFlowTopicShellClass(topic: string, urgency: CounselSessionFlowUrgency): string {
  if (/\b무효\b/.test(topic)) {
    return 'border-red-400/40 bg-red-950/40 ring-red-400/25';
  }
  if (/\b주의\b/.test(topic)) {
    return 'border-amber-400/35 bg-amber-950/30 ring-amber-400/20';
  }
  if (topic.startsWith('정상')) {
    return 'border-emerald-400/30 bg-emerald-950/25 ring-emerald-400/15';
  }
  switch (urgency) {
    case 'high':
      return 'border-rose-400/30 bg-rose-950/20 ring-rose-400/15';
    case 'medium':
      return 'border-amber-400/20 bg-white/[0.05] ring-amber-400/10';
    default:
      return 'border-white/12 bg-white/[0.04] ring-white/[0.08]';
  }
}

function counselFlowTopicPrimaryClass(topic: string): string {
  if (/\b무효\b/.test(topic)) return 'text-red-100';
  if (/\b주의\b/.test(topic)) return 'text-amber-100';
  if (topic.startsWith('정상')) return 'text-emerald-100';
  return 'text-slate-50';
}

function FlowStepTopicResult({
  topic,
  urgency,
}: {
  topic: string;
  urgency: CounselSessionFlowUrgency;
}) {
  const { primary, secondary } = parseCounselFlowTopic(topic);
  return (
    <div
      className={`mt-2 rounded-lg border px-3 py-2 ring-1 ${counselFlowTopicShellClass(topic, urgency)}`}
    >
      <p
        className={`text-base font-bold leading-snug tracking-tight sm:text-lg ${counselFlowTopicPrimaryClass(topic)}`}
      >
        {primary}
      </p>
      {secondary ? (
        <p className="mt-1 text-sm font-medium leading-snug text-slate-200 sm:text-[15px]">
          {secondary}
        </p>
      ) : null}
    </div>
  );
}

function DetailToggleButton({
  detailOpen,
  onPress,
  className = '',
}: {
  detailOpen: boolean;
  onPress: (e: MouseEvent) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-violet-300/90 underline-offset-2 hover:text-violet-200 hover:underline ${className}`}
      aria-expanded={detailOpen}
      onClick={onPress}
    >
      {detailOpen ? '상세 접기' : '상세보기'}
      <DetailToggleChevron open={detailOpen} />
    </button>
  );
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
  const hasDetail = Boolean(step.relatedTabId);
  const blockRef = useRef<HTMLElement>(null);

  const scrollBlockToPanelTop = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(blockRef.current);
      });
    });
  };

  const toggleWithScroll = () => {
    if (!hasDetail) return;
    onToggleDetail();
    scrollBlockToPanelTop();
  };

  const onDetailButton = (e: MouseEvent) => {
    e.stopPropagation();
    toggleWithScroll();
  };

  const onBlockClick = () => {
    toggleWithScroll();
  };

  const onBlockKeyDown = (e: KeyboardEvent) => {
    if (!hasDetail) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleWithScroll();
    }
  };

  return (
    <article
      id={egoOkCounselFlowStepElementId(step.order)}
      ref={blockRef}
      role={hasDetail ? 'button' : undefined}
      tabIndex={hasDetail ? 0 : undefined}
      aria-expanded={hasDetail ? detailOpen : undefined}
      onClick={hasDetail ? onBlockClick : undefined}
      onKeyDown={hasDetail ? onBlockKeyDown : undefined}
      className={`rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-sm ring-1 ring-white/5 sm:p-5 ${
        hasDetail ? 'cursor-pointer transition-colors hover:bg-white/[0.05]' : ''
      }`}
    >
      <header className="flex flex-wrap items-start gap-2 gap-y-1 border-b border-white/10 pb-3">
        <span className="font-mono text-lg font-extrabold tabular-nums text-violet-300">{step.order}.</span>
        <div className="min-w-0 flex-1">
          <h4 className="text-base font-bold leading-snug text-white sm:text-lg">{step.title}</h4>
          <FlowStepTopicResult topic={step.topic} urgency={step.urgency} />
        </div>
      </header>

      <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300">
        {step.prompts.map((p) => (
          <li key={p.slice(0, 48)}>{p}</li>
        ))}
      </ul>

      {hasDetail ? (
        <div className="mt-3 flex justify-end">
          <DetailToggleButton detailOpen={detailOpen} onPress={onDetailButton} />
        </div>
      ) : null}

      {hasDetail && detailOpen ? (
        <div className="mt-3" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <EgoOkCounselFlowStepDetailEmbed
            report={report}
            tabId={step.relatedTabId!}
            scaleId={step.relatedScaleId}
            {...embed}
          />
        </div>
      ) : null}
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
  const [openOrder, setOpenOrder] = useState<number | null>(null);
  const counselFlowScrollPendingRef = useRef<EgoOkCounselFlowScrollTarget | null>(null);
  const tabNav = useEgoOkReportTabNav();

  useEffect(() => {
    tabNav?.setCounselFlowOpenStep(openOrder);
  }, [openOrder, tabNav]);

  useEffect(() => {
    if (!tabNav) return;
    const scrollTarget = tabNav.counselFlowScrollToStep;
    if (scrollTarget == null) return;
    counselFlowScrollPendingRef.current = scrollTarget;
    setOpenOrder(scrollTarget.stepOrder);
    tabNav.clearCounselFlowScrollToStep();
  }, [tabNav, tabNav?.counselFlowScrollToStep]);

  useEffect(() => {
    const pending = counselFlowScrollPendingRef.current;
    if (!pending || openOrder !== pending.stepOrder) return;
    counselFlowScrollPendingRef.current = null;
    scrollEgoScaleSummaryTitleToPanelTop(pending.scaleId, {
      counselFlowStepOrder: pending.stepOrder,
    });
  }, [openOrder]);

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
      {flow.omitted.length > 0 ? (
        <section className="border-t border-white/10 pt-4">
          <h3 className="text-sm font-semibold text-slate-200">이번 순서에 넣지 않은 측도</h3>
          <p className="mt-1 text-xs text-slate-500">검사 결과를 짧게 요약했습니다. 유지·강화에 참고하세요.</p>
          <ul className="mt-3 space-y-3">
            {flow.omitted.map((block) => (
              <li
                key={block.title}
                className="rounded-xl border border-white/10 bg-black/15 px-3 py-2.5 sm:px-4 sm:py-3"
              >
                <p className="text-sm font-semibold text-slate-100">{block.title}</p>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm leading-relaxed text-slate-400">
                  {block.lines.map((line) => (
                    <li key={line.slice(0, 40)}>{line}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
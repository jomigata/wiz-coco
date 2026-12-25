'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  egoOkCounselFlowStepElementId,
  scrollEgoScaleSummaryTitleToPanelTop,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
  type EgoOkCounselFlowScrollTarget,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { CounselSessionFlowStep } from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
import {
  EgoOkCounselFlowStepDetailEmbed,
  type EgoOkCounselFlowEmbedContext,
} from '@/components/tests/egoOk/EgoOkCounselFlowStepDetailEmbed';
import { CounselFlowResultHighlight } from '@/components/tests/egoOk/CounselFlowResultHighlight';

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
        </div>
      </header>

      <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300 [word-break:keep-all]">
        {step.topic.trim() ? (
          <p className="m-0 font-medium text-slate-300">
            <CounselFlowResultHighlight text={step.topic} />
          </p>
        ) : null}
        <ul className={`m-0 list-inside list-disc space-y-2 ${step.topic.trim() ? 'pt-0.5' : ''}`}>
          {step.prompts.map((p) => (
            <li key={p.slice(0, 48)}>{p}</li>
          ))}
        </ul>
      </div>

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
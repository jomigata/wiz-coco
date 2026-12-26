'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  egoOkCounselFlowStepElementId,
  scrollEgoScaleSummaryTitleToPanelTop,
  scrollReportPanelElementToVisibleTop,
  useEgoOkReportTabNav,
  type EgoOkCounselFlowScrollTarget,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type {
  CounselSessionFlowStep,
  CounselSessionOmittedBlock,
} from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
import {
  counselFlowDetailContentLabel,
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
  const toneClass = detailOpen
    ? 'border-violet-400/60 bg-violet-500/30 text-violet-50 shadow-sm shadow-violet-950/35 ring-1 ring-violet-300/25 hover:border-violet-300/70 hover:bg-violet-500/40'
    : 'border-slate-400/50 bg-slate-800/70 text-slate-200 shadow-sm shadow-black/20 hover:border-slate-300/55 hover:bg-slate-700/70';

  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-sm font-semibold transition-colors ${toneClass} ${className}`}
      aria-expanded={detailOpen}
      onClick={onPress}
    >
      {detailOpen ? '상세 접기' : '상세 보기'}
      <DetailToggleChevron open={detailOpen} />
    </button>
  );
}

function OmittedInterpretationCard({
  block,
  index,
  report,
  embed,
  detailOpen,
  onToggleDetail,
}: {
  block: CounselSessionOmittedBlock;
  index: number;
  report: EgoOkReport;
  embed: EgoOkCounselFlowEmbedContext;
  detailOpen: boolean;
  onToggleDetail: () => void;
}) {
  const hasDetail = Boolean(block.relatedTabId);
  const cardRef = useRef<HTMLLIElement>(null);

  const scrollCardToTop = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollReportPanelElementToVisibleTop(cardRef.current);
      });
    });
  };

  const toggleWithScroll = () => {
    if (!hasDetail) return;
    onToggleDetail();
    scrollCardToTop();
  };

  const onDetailButton = (e: MouseEvent) => {
    e.stopPropagation();
    toggleWithScroll();
  };

  return (
    <li
      ref={cardRef}
      className="overflow-visible rounded-xl border border-white/10 bg-black/20 ring-1 ring-white/5"
    >
      <section
        className={`px-3 py-2.5 sm:px-4 sm:py-3 ${
          hasDetail
            ? `cursor-pointer transition-colors hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400/60 ${
                detailOpen ? 'border-b border-white/10' : ''
              }`
            : ''
        }`}
        aria-label={`${index + 1}) ${block.title}`}
        aria-expanded={hasDetail ? detailOpen : undefined}
        role={hasDetail ? 'button' : undefined}
        tabIndex={hasDetail ? 0 : undefined}
        onClick={hasDetail ? toggleWithScroll : undefined}
        onKeyDown={
          hasDetail
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleWithScroll();
                }
              }
            : undefined
        }
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-slate-100">
            {index + 1}) {block.title}
          </p>
          {hasDetail ? (
            <DetailToggleButton
              detailOpen={detailOpen}
              onPress={onDetailButton}
              className="mt-px shrink-0"
            />
          ) : null}
        </div>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">검사 결과</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{block.resultLine}</p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{block.stateLine}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{block.closingLine}</p>
      </section>
      {hasDetail && detailOpen ? (
        <section
          className="relative border-t-[3px] border-violet-400/80 bg-black/25 ring-inset ring-1 ring-violet-400/20"
          aria-label="상세 보기 화면"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-violet-400/85" aria-hidden />
          <p className="border-b border-violet-400/45 bg-violet-600/45 px-4 py-2 pl-5 text-xs font-bold tracking-wide text-violet-50">
            {counselFlowDetailContentLabel(block.relatedTabId, block.relatedScaleId)}
          </p>
          <div className="overflow-visible px-3 py-3 pl-4 pb-6 sm:px-4 sm:py-4 sm:pl-5 sm:pb-8">
            <EgoOkCounselFlowStepDetailEmbed
              report={report}
              tabId={block.relatedTabId!}
              scaleId={block.relatedScaleId}
              {...embed}
            />
          </div>
        </section>
      ) : null}
    </li>
  );
}

function OmittedInterpretationCards({
  blocks,
  report,
  embed,
}: {
  blocks: CounselSessionOmittedBlock[];
  report: EgoOkReport;
  embed: EgoOkCounselFlowEmbedContext;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <ul className="mt-3 space-y-3 border-t border-white/10 pt-3">
      {blocks.map((block, index) => (
        <OmittedInterpretationCard
          key={`${index}-${block.title}`}
          block={block}
          index={index}
          report={report}
          embed={embed}
          detailOpen={openIndex === index}
          onToggleDetail={() => setOpenIndex((prev) => (prev === index ? null : index))}
        />
      ))}
    </ul>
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
  const hasOmitted = (step.omittedInterpretations?.length ?? 0) > 0;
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

  const toggleDetailFromSummary = () => {
    if (!hasDetail) return;
    toggleWithScroll();
  };

  return (
    <article
      id={egoOkCounselFlowStepElementId(step.order)}
      ref={blockRef}
      className="overflow-visible rounded-xl border border-white/10 bg-white/[0.02] shadow-sm ring-1 ring-white/5"
    >
      <section
        className={`bg-white/[0.03] p-4 sm:p-5 ${
          hasDetail
            ? 'cursor-pointer transition-colors hover:bg-white/[0.055] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400/60'
            : ''
        } ${detailOpen ? 'border-b border-white/10' : ''}`}
        aria-label={step.title}
        aria-expanded={hasDetail ? detailOpen : undefined}
        role={hasDetail ? 'button' : undefined}
        tabIndex={hasDetail ? 0 : undefined}
        onClick={hasDetail ? toggleDetailFromSummary : undefined}
        onKeyDown={
          hasDetail
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleDetailFromSummary();
                }
              }
            : undefined
        }
      >
        <header className="flex flex-wrap items-start gap-2 gap-y-1 border-b border-white/10 pb-3">
          <span className="font-mono text-lg font-extrabold tabular-nums text-violet-300">{step.order}.</span>
          <div className="min-w-0 flex-1">
            <h4 className="text-base font-bold leading-snug text-white sm:text-lg">{step.title}</h4>
          </div>
        </header>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-slate-300 [word-break:keep-all]">
            {step.topic.trim() ? (
              <p className="m-0 font-medium text-slate-300">
                <CounselFlowResultHighlight text={step.topic} />
              </p>
            ) : null}
            {step.prompts.length > 0 ? (
              <ul className={`m-0 list-inside list-disc space-y-2 ${step.topic.trim() ? 'pt-0.5' : ''}`}>
                {step.prompts.map((p) => (
                  <li key={p.slice(0, 48)}>{p}</li>
                ))}
              </ul>
            ) : null}
            {hasOmitted ? (
              <OmittedInterpretationCards
                blocks={step.omittedInterpretations!}
                report={report}
                embed={embed}
              />
            ) : null}
          </div>
          {hasDetail ? (
            <DetailToggleButton detailOpen={detailOpen} onPress={onDetailButton} className="mt-px" />
          ) : null}
        </div>
      </section>

      {hasDetail && detailOpen ? (
        <section
          className="relative border-t-[3px] border-violet-400/80 bg-black/15 ring-inset ring-1 ring-violet-400/20"
          aria-label="상세 보기 화면"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-violet-400/85" aria-hidden />
          <p className="border-b border-violet-400/45 bg-violet-600/45 px-4 py-2 pl-5 text-xs font-bold tracking-wide text-violet-50 sm:px-5">
            상세 보기
          </p>
          <div className="overflow-visible px-3 py-3 pl-4 pb-6 sm:px-4 sm:py-4 sm:pl-5 sm:pb-8">
            <EgoOkCounselFlowStepDetailEmbed
              report={report}
              tabId={step.relatedTabId!}
              scaleId={step.relatedScaleId}
              selfHelpOmitAdultPairLine={step.selfHelpOmitAdultPairLine}
              pairCoordinationSessionGuide={step.pairCoordinationSessionGuide}
              {...embed}
            />
          </div>
        </section>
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
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-slate-300">
        {flow.lead}
      </p>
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
    </div>
  );
}
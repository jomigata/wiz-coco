'use client';

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';
import { EgoOkReportPrintImmediateButton } from '@/components/tests/egoOk/EgoOkReportPrintImmediateButton';
import { EgoOkReportPrintableSection } from '@/components/tests/egoOk/EgoOkReportPrintableSection';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import {
  scrollReportPanelElementToVisibleLine,
  scrollReportPanelElementToVisibleTop,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { sortSelfHelpTherapyPlansByCounselPriority } from '@/lib/egoOkCounselSessionFlow';
import {
  buildSelfHelpInnerMindTherapyPlan,
  buildSelfHelpLifeTherapyPlan,
  buildSelfHelpPolarityTherapyPlan,
  type SelfHelpTherapyDomainPlan,
} from '@/lib/egoOkSelfHelpTherapySupplementary';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  buildCounselorPairAndAdultGuidance,
  buildSelfHelpTherapyScalePlan,
  formatClientTasksForCounselor,
  type ClientTherapyExampleItem,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import { mergeSimilarClientTherapyExamples } from '@/lib/egoOkClientTherapyExampleMerge';
import { buildTherapySubPrintBlockIdsForExamples } from '@/lib/egoOkTherapyPrintBlocks';
import {
  CLIENT_THERAPY_SCENARIO_MODE_LABEL,
  type ClientTherapyPracticalScenario,
  type ClientTherapyScenarioBeat,
} from '@/lib/egoOkClientTherapyPracticalScenarios';
import {
  displayScenarioSpeakerLabel,
  normalizeScenarioBeat,
} from '@/lib/egoOkClientTherapyScenarioBeat';
import { buildClientTherapyGuidanceDisplayLines } from '@/lib/egoOkClientTherapyPracticeGuidance';
import {
  filterCounselObservationForEgoScale,
  mergeSelfHelpObservationLeadLine,
} from '@/lib/egoOkSelfHelpCounselObservation';
import {
  InnerMindEgoOkPairRichText,
  InnerMindSelfHelpTopicTitle,
} from '@/components/tests/egoOk/InnerMindEgoOkPairRichText';
import { PolaritySelfHelpTopicTitle } from '@/components/tests/egoOk/PolaritySelfHelpTopicTitle';
import { formatCurrentStageStageOnlyLeadIn, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';

const SCALE_ORDER: EgoOkScaleScore['id'][] = ['CP', 'NP', 'A', 'FC', 'AC'];

export type SelfHelpPanelBlockKey =
  | { kind: 'scale'; scaleId: EgoScaleId }
  | { kind: 'pair' }
  | { kind: 'inner' }
  | { kind: 'polarity' }
  | { kind: 'life' };

function selfHelpBlockKeyEquals(a: SelfHelpPanelBlockKey | null, b: SelfHelpPanelBlockKey | null): boolean {
  if (a == null || b == null) return a === b;
  if (a.kind !== b.kind) return false;
  if (a.kind === 'scale' && b.kind === 'scale') return a.scaleId === b.scaleId;
  return true;
}

function formatCompactPlus243BandLabel(plan: SelfHelpTherapyScalePlan): string {
  if (plan.inRecommended) return '권장구간';
  if (plan.stage <= 3) return '부족';
  return '과잉';
}

function bandLabelTone(label: string): string {
  if (label === '권장구간' || label === '권장') return 'text-emerald-300/90';
  if (label === '부족') return 'text-sky-300/90';
  return 'text-amber-300/90';
}

export const CLIENT_THERAPY_DOMAIN_INSTRUCTION =
  '아래 주제 중 하나만 골라, 내담자에게 읽어 주거나 함께 봅니다. 「다음 면담까지 일상에서 한 번만 해 보면 된다」고 말해 주면 부담이 줄어듭니다.';

/** 속마음 분석 등 — 자아당 주제 1개 */
export const CLIENT_THERAPY_SINGLE_TOPIC_INSTRUCTION =
  '아래 주제를 내담자에게 읽어 주거나 함께 봅니다. 「다음 면담까지 일상에서 한 번만 해 보면 된다」고 말해 주면 부담이 줄어듭니다.';

/** 화면 숨김 — 인쇄 클론에서만 설명·주제 헤더 노출 */
function SelfHelpPrintOnlyOnPaper({ children }: { children: ReactNode }) {
  return (
    <div className="hidden" data-ego-ok-print-only aria-hidden>
      {children}
    </div>
  );
}

export function ClientTherapyTopicPrintLead({
  example,
  subtitleTopicMode = 'innerMind',
  instruction,
  sectionLabel,
  sectionBelowLabel,
}: {
  example: ClientTherapyExampleItem;
  subtitleTopicMode?: 'innerMind' | 'polarity';
  instruction?: string;
  /** 인쇄 preface 좌상단 — 내담자 자율치료 등 */
  sectionLabel?: string;
  /** 인쇄 시 섹션 라벨 아래 — 자아 번호·겉/속·차이 두 줄 */
  sectionBelowLabel?: ReactNode;
}) {
  return (
    <div className="max-w-full text-slate-200" data-ego-ok-print-self-help-preface>
      {sectionLabel ? (
        <p
          className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800"
          data-ego-ok-print-section-label
        >
          {sectionLabel}
        </p>
      ) : null}
      {sectionBelowLabel}
      {instruction ? <p className="mb-3 text-sm leading-relaxed">{instruction}</p> : null}
      <div
        className="rounded-md border border-white/10 bg-black/15 px-2.5 py-2"
        data-ego-ok-print-self-help-summary-card
      >
        <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
          이번 주 실천 주제
        </p>
        <div className="mt-1.5 text-base font-semibold">
          {subtitleTopicMode === 'polarity' ? (
            <PolaritySelfHelpTopicTitle title={example.title} />
          ) : (
            <InnerMindSelfHelpTopicTitle title={example.title} />
          )}
        </div>
      </div>
    </div>
  );
}

function TherapyGuidancePrintPreface({
  example,
  subtitleTopicMode = 'innerMind',
  instruction,
  withInstruction = false,
  sectionLabel,
  sectionBelowLabel,
}: {
  example: ClientTherapyExampleItem;
  subtitleTopicMode?: 'innerMind' | 'polarity';
  instruction?: string;
  /** true면 설명 문단도 인쇄 상단에 포함 (대표 블록) */
  withInstruction?: boolean;
  sectionLabel?: string;
  sectionBelowLabel?: ReactNode;
}) {
  return (
    <SelfHelpPrintOnlyOnPaper>
      <ClientTherapyTopicPrintLead
        example={example}
        subtitleTopicMode={subtitleTopicMode}
        instruction={withInstruction ? instruction : undefined}
        sectionLabel={sectionLabel}
        sectionBelowLabel={sectionBelowLabel}
      />
    </SelfHelpPrintOnlyOnPaper>
  );
}

function SelfHelpSubsection({
  label,
  variant,
  children,
  className = '',
  blockPrint,
  printContextHeader,
  printLead,
  headerActionsBesidePrint,
  labelRef,
  scrollAnchorRef,
}: {
  label: string;
  variant: 'violet' | 'teal' | 'indigo' | 'amber' | 'sky';
  children: ReactNode;
  className?: string;
  blockPrint?: {
    id: string;
    title: string;
    subtitle?: string;
    omitSectionHeadingInBundle?: boolean;
    documentHeadingSuffix?: string;
  };
  /** 인쇄 블록 상단 — 속마음 자아 타이틀·점수 등 */
  printContextHeader?: ReactNode;
  /** 인쇄 시에만 설명·실천 주제 (화면 중복 방지) */
  printLead?: ReactNode;
  /** 제목 행 우측 — 인쇄 버튼 왼쪽 (자율치료 안내 등) */
  headerActionsBesidePrint?: ReactNode;
  /** 펼침 시 스크롤 앵커 — 「내담자 자율치료」 라벨 */
  labelRef?: RefObject<HTMLParagraphElement | null>;
  /** 펼침 스크롤 — teal 블록 테두리 상단(라벨·여백 포함) */
  scrollAnchorRef?: RefObject<HTMLDivElement | null>;
}) {
  const shell: Record<typeof variant, string> = {
    violet: 'border-l-violet-400/70 bg-violet-950/25 ring-1 ring-inset ring-violet-400/10',
    teal: 'border-l-teal-400/70 bg-teal-950/20 ring-1 ring-inset ring-teal-400/12',
    indigo: 'border-l-indigo-400/60 bg-indigo-950/22 ring-1 ring-inset ring-indigo-400/10',
    sky: 'border-l-sky-400/65 bg-slate-900/60 ring-1 ring-inset ring-sky-500/15',
    amber:
      'border-l-amber-400/70 bg-gradient-to-br from-amber-950/25 to-slate-900/50 ring-1 ring-inset ring-amber-400/15',
  };
  const labelClass: Record<typeof variant, string> = {
    violet: 'text-violet-300/85',
    teal: 'text-teal-300/85',
    indigo: 'text-indigo-300/85',
    sky: 'text-sky-300/90',
    amber: 'text-amber-200/90',
  };
  const rootRef = useRef<HTMLDivElement>(null);
  const setRootEl = (el: HTMLDivElement | null) => {
    rootRef.current = el;
    if (scrollAnchorRef) scrollAnchorRef.current = el;
  };
  const registerBlock = useEgoOkReportBlockPrintOptional()?.registerBlock;
  const unregisterBlock = useEgoOkReportBlockPrintOptional()?.unregisterBlock;
  useLayoutEffect(() => {
    if (!registerBlock || !unregisterBlock || !blockPrint) return;
    registerBlock({
      id: blockPrint.id,
      title: blockPrint.title,
      subtitle: blockPrint.subtitle,
      omitSectionHeadingInBundle: blockPrint.omitSectionHeadingInBundle,
      documentHeadingSuffix: blockPrint.documentHeadingSuffix,
      getRoot: () => rootRef.current,
    });
    return () => unregisterBlock(blockPrint.id);
  }, [
    blockPrint?.id,
    blockPrint?.documentHeadingSuffix,
    blockPrint?.omitSectionHeadingInBundle,
    blockPrint?.subtitle,
    blockPrint?.title,
    registerBlock,
    unregisterBlock,
  ]);

  return (
    <div
      ref={setRootEl}
      data-ego-ok-print-block
      className={`mt-4 rounded-lg border border-white/[0.08] border-l-[3px] px-3 py-2.5 shadow-sm shadow-black/20 ${shell[variant]} ${className}`}
      {...(blockPrint?.omitSectionHeadingInBundle && blockPrint.id.startsWith('inner-mind-')
        ? { 'data-ego-ok-inner-mind-self-help-single': 'true' }
        : {})}
      {...(blockPrint?.omitSectionHeadingInBundle && blockPrint.id.startsWith('polarity-')
        ? { 'data-ego-ok-polarity-self-help-single': 'true' }
        : {})}
    >
      {printContextHeader}
      {blockPrint?.omitSectionHeadingInBundle ? null : printLead}
      <div className="flex items-start justify-between gap-2">
        <p
          ref={labelRef}
          className={`min-w-0 flex-1 text-xs font-semibold uppercase tracking-wide ${labelClass[variant]}`}
          data-ego-ok-print-keep-color
          {...(blockPrint?.omitSectionHeadingInBundle && printLead
            ? { 'data-ego-ok-no-print': true }
            : {})}
        >
          {label}
        </p>
        {headerActionsBesidePrint ? (
          <div className="flex shrink-0 items-center gap-1.5">{headerActionsBesidePrint}</div>
        ) : null}
      </div>
      {blockPrint?.omitSectionHeadingInBundle ? (
        <div className="mt-2">{printLead}</div>
      ) : null}
      <div
        className="mt-2"
        {...(blockPrint?.omitSectionHeadingInBundle
          ? { 'data-ego-ok-print-self-help-detail': 'true' }
          : {})}
      >
        {children}
      </div>
    </div>
  );
}

function SelfHelpTherapyBlockBody({
  stageLeadIn,
  summary,
  guidanceLines,
  counselorTasks,
  clientInstruction,
  clientTherapyExamples,
  showClientSection = true,
}: {
  stageLeadIn: string;
  summary: string;
  guidanceLines: string[];
  counselorTasks: string[];
  clientInstruction: string;
  clientTherapyExamples: ClientTherapyExampleItem[];
  showClientSection?: boolean;
}) {
  return (
    <>
      <SelfHelpSubsection label="상담 관찰 · 설명" variant="sky" className="!mt-0 first:mt-0">
        <CounselObservationExplanation
          stageLeadIn={stageLeadIn}
          summary={summary}
          guidanceLines={guidanceLines}
        />
      </SelfHelpSubsection>

      <SelfHelpSubsection label="상담사가 할 일" variant="amber" className="mt-5">
        <ul className="space-y-2.5">
          {counselorTasks.map((line) => (
            <li
              key={line}
              className="flex gap-2.5 text-sm leading-relaxed text-amber-50/95 before:mt-2 before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:bg-amber-400/90 before:content-['']"
            >
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </SelfHelpSubsection>

      {showClientSection && clientTherapyExamples.length > 0 ? (
        <ClientSelfHelpTherapyTealSection
          examples={clientTherapyExamples}
          instruction={clientInstruction}
        />
      ) : null}
    </>
  );
}

function splitObservationSentences(summary: string): string[] {
  return summary
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseCounselGuidanceLine(line: string): { label?: string; body: string; tone: 'caution' | 'recommend' | 'neutral' } {
  const caution = line.match(/^주의:\s*(.*)$/);
  if (caution) return { label: '주의', body: caution[1]!.trim(), tone: 'caution' };
  const recommend = line.match(/^권장:\s*(.*)$/);
  if (recommend) return { label: '권장', body: recommend[1]!.trim(), tone: 'recommend' };
  const bullet = line.match(/^•\s*([\s\S]*)$/);
  if (bullet) return { body: bullet[1]!.trim(), tone: 'neutral' };
  const scaleLead = line.match(/^(CP|NP|A|FC|AC)\s*·\s*([\s\S]*)$/);
  if (scaleLead) return { label: scaleLead[1], body: scaleLead[2]!.trim(), tone: 'neutral' };
  return { body: line.trim(), tone: 'neutral' };
}

const OBSERVATION_LINE_ITEM =
  "flex gap-2.5 text-sm leading-relaxed [word-break:keep-all] before:mt-2.5 before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:bg-sky-400/85 before:content-['']";

function counselGuidanceBodyClass(tone: 'caution' | 'recommend' | 'neutral'): string {
  if (tone === 'caution') return 'text-amber-50/95';
  if (tone === 'recommend') return 'text-emerald-50/95';
  return 'text-slate-100/95';
}

function counselGuidanceLabelClass(tone: 'caution' | 'recommend' | 'neutral'): string {
  if (tone === 'caution') return 'border-amber-400/45 bg-amber-950/50 text-amber-100';
  if (tone === 'recommend') return 'border-emerald-400/40 bg-emerald-950/45 text-emerald-100';
  return 'border-sky-400/40 bg-sky-950/40 text-sky-100';
}

function CounselObservationExplanation({
  stageLeadIn,
  summary,
  guidanceLines,
}: {
  stageLeadIn: string;
  summary: string;
  guidanceLines: string[];
}) {
  const sentences = splitObservationSentences(summary);
  const { leadLine, restSentences } = mergeSelfHelpObservationLeadLine(stageLeadIn, sentences);
  const hasBody = leadLine != null || restSentences.length > 0;

  return (
    <div className="rounded-md border border-sky-500/15 bg-sky-950/15 px-2.5 py-2.5">
      {leadLine ? (
        <p className="text-sm font-medium leading-relaxed text-slate-100/95 [word-break:keep-all]">
          {leadLine}
        </p>
      ) : null}
      {restSentences.length > 0 ? (
        <ul className={`space-y-2.5 ${leadLine ? 'mt-2.5' : ''}`}>
          {restSentences.map((sentence) => (
            <li key={sentence.slice(0, 56)} className={OBSERVATION_LINE_ITEM}>
              <span className="text-slate-100/95">{sentence}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {guidanceLines.length > 0 ? (
        <ul
          className={`space-y-2.5 ${hasBody ? 'mt-3 border-t border-sky-400/25 pt-3' : ''}`}
        >
          {guidanceLines.map((line) => {
            const parsed = parseCounselGuidanceLine(line);
            return (
              <li key={line.slice(0, 56)} className="flex gap-2 text-sm leading-relaxed [word-break:keep-all]">
                {parsed.label ? (
                  <span
                    className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${counselGuidanceLabelClass(parsed.tone)}`}
                  >
                    {parsed.label}
                  </span>
                ) : (
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400/85"
                    aria-hidden
                  />
                )}
                <span className={`min-w-0 flex-1 pt-0.5 ${counselGuidanceBodyClass(parsed.tone)}`}>
                  {parsed.body}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function DetailToggleChip({ open }: { open: boolean }) {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-violet-400/35 bg-violet-950/40 px-2.5 py-1 text-xs font-medium text-violet-200"
      aria-hidden
    >
      상세보기
      <EgoOkReportNavTriangle
        direction={open ? 'up' : 'down'}
        sizeClass="h-[1em] w-[1em]"
      />
    </span>
  );
}

function SelfHelpCollapsibleSection({
  sectionKey,
  isOpen,
  onToggle,
  forceOpen,
  headerBadge,
  title,
  indexLabel,
  children,
}: {
  sectionKey: string;
  isOpen: boolean;
  onToggle: () => void;
  forceOpen?: boolean;
  headerBadge?: string | null;
  title: ReactNode;
  indexLabel?: string;
  children: ReactNode;
}) {
  const headerRef = useRef<HTMLDivElement>(null);
  const expanded = forceOpen === true ? true : isOpen;

  useLayoutEffect(() => {
    if (expanded) scrollReportPanelElementToVisibleTop(headerRef.current);
  }, [expanded, sectionKey]);

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] shadow-sm ring-1 ring-white/5">
      <div
        ref={headerRef}
        role={forceOpen ? undefined : 'button'}
        tabIndex={forceOpen ? undefined : 0}
        className={`flex flex-wrap items-start justify-between gap-2 p-5 pb-4 ${
          forceOpen ? '' : 'cursor-pointer hover:bg-white/[0.02]'
        }`}
        aria-expanded={expanded}
        onClick={forceOpen ? undefined : onToggle}
        onKeyDown={
          forceOpen
            ? undefined
            : (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggle();
                }
              }
        }
      >
        <h4 className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-1 text-lg font-bold tracking-tight text-white sm:text-xl">
          {indexLabel ? (
            <span className="font-mono text-base font-extrabold text-violet-300 tabular-nums">{indexLabel}</span>
          ) : null}
          <span>{title}</span>
          {headerBadge ? (
            <span className={`text-sm font-semibold ${bandLabelTone(headerBadge)}`}>({headerBadge})</span>
          ) : null}
        </h4>
        {!forceOpen ? <DetailToggleChip open={expanded} /> : null}
      </div>

      {expanded ? <div className="border-t border-white/10 px-5 pb-5">{children}</div> : null}
    </article>
  );
}

const CLIENT_THERAPY_DOTTED_LIST_ITEM_CLASS =
  "flex gap-2 before:mt-2 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-teal-400/70 before:content-['']";

function ClientTherapyDottedLinesList({
  lines,
  borderClass,
  backgroundClass,
  textClass = 'text-slate-200',
  renderLine,
}: {
  lines: string[];
  borderClass: string;
  backgroundClass: string;
  textClass?: string;
  renderLine?: (line: string) => ReactNode;
}) {
  return (
    <ul
      className={`mt-1.5 space-y-1.5 rounded-md border px-2.5 py-2 text-sm leading-relaxed ${borderClass} ${backgroundClass} ${textClass}`}
    >
      {lines.map((line) => (
        <li key={line.slice(0, 48)} className={CLIENT_THERAPY_DOTTED_LIST_ITEM_CLASS}>
          {renderLine ? renderLine(line) : <span className="[word-break:keep-all]">{line}</span>}
        </li>
      ))}
    </ul>
  );
}

function ClientTherapyScenarioBeatRow({
  beat,
  richInnerMindPairs,
}: {
  beat: ClientTherapyScenarioBeat;
  richInnerMindPairs?: boolean;
}) {
  const { speaker, direction, line } = normalizeScenarioBeat(beat);
  const speakerLabel = displayScenarioSpeakerLabel(speaker);

  if (!speakerLabel && !line && direction) {
    return (
      <p className="rounded-md border border-slate-600/35 bg-slate-900/40 px-2 py-1.5 text-xs leading-relaxed text-slate-300/95 italic [word-break:keep-all]">
        ({direction})
      </p>
    );
  }

  return (
    <div className="rounded-md border border-slate-600/30 bg-slate-900/35 px-2 py-1.5 [word-break:keep-all]">
      {speakerLabel ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-200/90">{speakerLabel}</p>
      ) : null}
      {direction ? (
        <p className={`text-xs leading-relaxed text-slate-400/95 italic ${speakerLabel ? 'mt-1' : ''}`}>
          ({direction})
        </p>
      ) : null}
      {line ? (
        <p
          className={`text-sm leading-relaxed text-slate-100 ${
            speakerLabel || direction ? 'mt-1 border-l-2 border-teal-400/35 pl-2' : ''
          }`}
        >
          {richInnerMindPairs ? (
            <InnerMindEgoOkPairRichText text={line} />
          ) : (
            line
          )}
        </p>
      ) : null}
    </div>
  );
}

function ClientTherapyPracticalScenariosBlock({
  scenarios,
  richInnerMindPairs,
}: {
  scenarios: ClientTherapyPracticalScenario[];
  richInnerMindPairs?: boolean;
}) {
  if (scenarios.length === 0) return null;

  return (
    <div className="mt-1.5 space-y-2.5">
      {scenarios.map((scenario) => (
        <div
          key={`${scenario.mode}-${scenario.heading}`}
          className="rounded-md border border-rose-400/25 bg-rose-950/20 px-2.5 py-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-rose-300/35 bg-rose-900/40 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-100">
              {CLIENT_THERAPY_SCENARIO_MODE_LABEL[scenario.mode]}
            </span>
            <p className="text-sm font-medium text-rose-50/95 [word-break:keep-all]">{scenario.heading}</p>
          </div>
          {scenario.setup ? (
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300/90 [word-break:keep-all]">{scenario.setup}</p>
          ) : null}
          <div className="mt-2 space-y-2">
            {scenario.beats.map((beat, beatIndex) => (
              <ClientTherapyScenarioBeatRow
                key={`${beatIndex}-${beatKeyFromBeat(beat)}`}
                beat={beat}
                richInnerMindPairs={richInnerMindPairs}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function beatKeyFromBeat(beat: ClientTherapyScenarioBeat): string {
  const n = normalizeScenarioBeat(beat);
  return `${n.speaker}-${n.direction}-${n.line}`.slice(0, 48);
}

function ClientTherapyExampleGuidanceBody({
  example,
  practiceLines,
  expectedEffectLines,
  richPairs,
  richLine,
  therapyPrintScopeId,
  printTitlePrefix,
  partialPrintToggles,
  clientInstruction,
  subtitleTopicMode = 'innerMind',
  detailTopBorderClass = 'border-amber-400/35',
}: {
  example: ClientTherapyExampleItem;
  practiceLines: string[];
  expectedEffectLines: string[];
  richPairs: boolean;
  richLine: (line: string) => ReactNode;
  therapyPrintScopeId?: string;
  printTitlePrefix?: string;
  partialPrintToggles: boolean;
  clientInstruction?: string;
  subtitleTopicMode?: 'innerMind' | 'polarity';
  detailTopBorderClass?: string;
}) {
  const practiceBlockId = therapyPrintScopeId ? `${therapyPrintScopeId}-practice` : '';
  const scenariosBlockId = therapyPrintScopeId ? `${therapyPrintScopeId}-scenarios` : '';
  const effectsBlockId = therapyPrintScopeId ? `${therapyPrintScopeId}-effects` : '';
  const titleBase = printTitlePrefix ?? '자율치료';
  const practiceBlock = (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-violet-300/80">실천 안내</p>
      <ClientTherapyDottedLinesList
        lines={practiceLines}
        borderClass="border-violet-400/20"
        backgroundClass="bg-slate-900/55"
        renderLine={richPairs ? richLine : undefined}
      />
    </>
  );

  const scenariosBlock =
    example.playbook.scenarios.length > 0 ? (
      <>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-rose-300/85">실전예제</p>
        <ClientTherapyPracticalScenariosBlock
          scenarios={example.playbook.scenarios}
          richInnerMindPairs={richPairs}
        />
      </>
    ) : null;

  const effectsBlock = (
    <>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-indigo-300/80">예상 자아 변화</p>
      <ClientTherapyDottedLinesList
        lines={expectedEffectLines}
        borderClass="border-indigo-400/20"
        backgroundClass="bg-indigo-950/25"
        renderLine={richPairs ? richLine : undefined}
      />
    </>
  );

  const hidePrintButton = Boolean(
    therapyPrintScopeId?.startsWith('inner-mind-') || therapyPrintScopeId?.startsWith('polarity-'),
  );
  /** 속마음 — 상단 printLead에 주제 카드가 있으므로 하위 블록마다 중복 preface 제외 */
  const subPrintPreface =
    hidePrintButton ? null : (
      <TherapyGuidancePrintPreface
        example={example}
        subtitleTopicMode={subtitleTopicMode}
        instruction={clientInstruction}
      />
    );

  if (partialPrintToggles && therapyPrintScopeId) {
    return (
      <div
        className={`border-t ${detailTopBorderClass} px-3 pb-3 pt-2.5`}
        data-ego-ok-print-trim-empty
        data-ego-ok-print-self-help-detail
      >
        <EgoOkReportPrintableSection
          blockId={practiceBlockId}
          printTitle={`${titleBase} · 실천 안내`}
          heading={
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-300/80">실천 안내</p>
          }
          syncExcludeAttribute
          hidePrintButton={hidePrintButton}
          contentClassName="mt-0"
        >
          {subPrintPreface}
          <ClientTherapyDottedLinesList
            lines={practiceLines}
            borderClass="border-violet-400/20"
            backgroundClass="bg-slate-900/55"
            renderLine={richPairs ? richLine : undefined}
          />
        </EgoOkReportPrintableSection>
        {example.playbook.scenarios.length > 0 ? (
          <EgoOkReportPrintableSection
            blockId={scenariosBlockId}
            printTitle={`${titleBase} · 실전예제`}
            className="mt-3"
            heading={
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-300/85">실전예제</p>
            }
            syncExcludeAttribute
            hidePrintButton={hidePrintButton}
            contentClassName="mt-0"
          >
            {subPrintPreface}
            <ClientTherapyPracticalScenariosBlock
              scenarios={example.playbook.scenarios}
              richInnerMindPairs={richPairs}
            />
          </EgoOkReportPrintableSection>
        ) : null}
        <EgoOkReportPrintableSection
          blockId={effectsBlockId}
          printTitle={`${titleBase} · 예상 자아 변화`}
          className="mt-3"
          heading={
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-300/80">예상 자아 변화</p>
          }
          syncExcludeAttribute
          hidePrintButton={hidePrintButton}
          contentClassName="mt-0"
        >
          {subPrintPreface}
          <ClientTherapyDottedLinesList
            lines={expectedEffectLines}
            borderClass="border-indigo-400/20"
            backgroundClass="bg-indigo-950/25"
            renderLine={richPairs ? richLine : undefined}
          />
        </EgoOkReportPrintableSection>
      </div>
    );
  }

  return (
    <div
      className={`border-t ${detailTopBorderClass} px-3 pb-3 pt-2.5`}
      data-ego-ok-print-self-help-detail
    >
      {practiceBlock}
      {scenariosBlock}
      {effectsBlock}
    </div>
  );
}

function ClientTherapyGuideToggleButton({
  isOpen,
  onToggle,
  compact = false,
  openLabel = '실전예제 보기',
  closeLabel = '실전예제 닫기',
}: {
  isOpen: boolean;
  onToggle: () => void;
  compact?: boolean;
  openLabel?: string;
  closeLabel?: string;
}) {
  const textSize = compact ? 'text-[11px]' : 'text-xs';
  return (
    <button
      type="button"
      data-ego-ok-no-print
      className="inline-flex shrink-0 cursor-pointer items-center rounded-md outline-none ring-offset-2 ring-offset-slate-950 focus-visible:ring-2 focus-visible:ring-teal-400/40"
      aria-expanded={isOpen}
      aria-label={isOpen ? closeLabel : openLabel}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <span
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-normal text-slate-400 ${textSize} ${
          isOpen ? 'border-teal-400/40 bg-teal-950/40' : 'border-white/15 bg-white/[0.04]'
        }`}
      >
        실전예제
        <EgoOkReportNavTriangle
          direction={isOpen ? 'up' : 'down'}
          className="text-slate-400"
          sizeClass={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}
        />
      </span>
    </button>
  );
}

function ClientTherapyExampleCard({
  example,
  index,
  isOpen,
  onToggle,
  titleVariant = 'numbered',
  subtitleTopicMode = 'innerMind',
  therapyPrintScopeId,
  printTitlePrefix,
  clientInstruction,
  hideGuideToggleOnCard = false,
  selfHelpPrintBlockId,
  onSelfHelpPrintBefore,
  guideScrollBlockRef,
  guideToggleLabels,
}: {
  example: ClientTherapyExampleItem;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  titleVariant?: 'numbered' | 'subtitle';
  subtitleTopicMode?: 'innerMind' | 'polarity';
  therapyPrintScopeId?: string;
  printTitlePrefix?: string;
  clientInstruction?: string;
  /** 속마음 단일 주제 — 안내 버튼은 섹션 헤더(프린터 위) */
  hideGuideToggleOnCard?: boolean;
  selfHelpPrintBlockId?: string;
  onSelfHelpPrintBefore?: () => void;
  /** 부정성·속마음 단일 — 펼침 시 「내담자 자율치료」 라벨을 화면 상단으로 */
  guideScrollBlockRef?: RefObject<HTMLDivElement | null>;
  guideToggleLabels?: { open: string; close: string };
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const runScroll = () => {
      if (guideScrollBlockRef?.current) {
        scrollReportPanelElementToVisibleTop(guideScrollBlockRef.current, { insetPx: 12 });
        return;
      }
      scrollReportPanelElementToVisibleLine(cardRef.current, 2);
    };
    runScroll();
    const id = requestAnimationFrame(() => requestAnimationFrame(runScroll));
    return () => cancelAnimationFrame(id);
  }, [guideScrollBlockRef, isOpen, example.title]);

  const singleSubtitleCard = titleVariant === 'subtitle';
  const shellClass =
    singleSubtitleCard || !isOpen
      ? 'rounded-lg border border-white/10 bg-black/20'
      : 'rounded-lg border-2 border-amber-400/65 bg-amber-950/25 shadow-inner shadow-amber-900/25 ring-1 ring-amber-300/30';

  const { practiceLines, expectedEffectLines } = useMemo(
    () => buildClientTherapyGuidanceDisplayLines(example.playbook),
    [example.playbook],
  );
  const richPairs = titleVariant === 'subtitle';
  const richLine = (line: string) => (
    <InnerMindEgoOkPairRichText text={line} className="text-slate-200" />
  );

  const guidanceBodyCollapsedPrint = (
    <ClientTherapyExampleGuidanceBody
      example={example}
      practiceLines={practiceLines}
      expectedEffectLines={expectedEffectLines}
      richPairs={richPairs}
      richLine={richLine}
      therapyPrintScopeId={therapyPrintScopeId}
      printTitlePrefix={printTitlePrefix}
      partialPrintToggles={Boolean(therapyPrintScopeId)}
      clientInstruction={clientInstruction}
      subtitleTopicMode={subtitleTopicMode}
    />
  );

  const guidanceBody = (
    <ClientTherapyExampleGuidanceBody
      example={example}
      practiceLines={practiceLines}
      expectedEffectLines={expectedEffectLines}
      richPairs={richPairs}
      richLine={richLine}
      therapyPrintScopeId={therapyPrintScopeId}
      printTitlePrefix={printTitlePrefix}
      partialPrintToggles={Boolean(therapyPrintScopeId) && isOpen}
      clientInstruction={clientInstruction}
      subtitleTopicMode={subtitleTopicMode}
      detailTopBorderClass={singleSubtitleCard ? 'border-white/10' : 'border-amber-400/35'}
    />
  );

  const singleTopicHeaderToggles = titleVariant === 'subtitle' && isOpen;
  const guideToggleProps = guideToggleLabels
    ? { openLabel: guideToggleLabels.open, closeLabel: guideToggleLabels.close }
    : {};

  const topicTitle =
    titleVariant === 'subtitle' ? (
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-300/90">
            이번 주 실천 주제
          </p>
          <div className="flex shrink-0 flex-col items-end gap-1.5" data-ego-ok-no-print>
            {isOpen ? (
              <>
                {selfHelpPrintBlockId ? (
                  <EgoOkReportPrintImmediateButton
                    mode="block"
                    blockId={selfHelpPrintBlockId}
                    compact
                    ariaLabel="내담자 자율치료 전체 인쇄"
                    className="!p-1"
                    onBeforePrint={onSelfHelpPrintBefore}
                  />
                ) : null}
                <ClientTherapyGuideToggleButton
                  isOpen={isOpen}
                  onToggle={onToggle}
                  compact
                  {...guideToggleProps}
                />
              </>
            ) : (
              <ClientTherapyGuideToggleButton
                isOpen={isOpen}
                onToggle={onToggle}
                compact
                {...guideToggleProps}
              />
            )}
          </div>
        </div>
        <div className="mt-1">
          {subtitleTopicMode === 'polarity' ? (
            <PolaritySelfHelpTopicTitle title={example.title} />
          ) : (
            <InnerMindSelfHelpTopicTitle title={example.title} />
          )}
        </div>
      </div>
    ) : (
      <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm leading-snug text-slate-200">
          <span className="mr-1.5 font-mono text-xs font-bold tabular-nums text-teal-300/90">{index + 1}.</span>
          「{example.title}」
        </p>
        <ClientTherapyGuideToggleButton isOpen={isOpen} onToggle={onToggle} {...guideToggleProps} />
      </div>
    );

  return (
    <li>
      <div ref={cardRef} className={shellClass}>
        <div
          className={`p-2.5 ${
            isOpen && !singleSubtitleCard ? 'hover:bg-amber-950/35' : 'hover:bg-white/[0.03]'
          }`}
          {...(hideGuideToggleOnCard ? { 'data-ego-ok-no-print': true } : {})}
        >
          <div
            className={`min-w-0 rounded-md outline-none ring-offset-2 ring-offset-slate-950 ${
              singleSubtitleCard ? 'focus-visible:ring-2 focus-visible:ring-teal-400/35' : 'focus-visible:ring-2 focus-visible:ring-amber-400/35'
            } ${singleTopicHeaderToggles ? '' : 'cursor-pointer'}`}
            role={singleTopicHeaderToggles ? undefined : 'button'}
            tabIndex={singleTopicHeaderToggles ? undefined : 0}
            aria-expanded={singleTopicHeaderToggles ? undefined : isOpen}
            onClick={singleTopicHeaderToggles ? undefined : onToggle}
            onKeyDown={
              singleTopicHeaderToggles
                ? undefined
                : (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onToggle();
                    }
                  }
            }
          >
            {topicTitle}
          </div>
        </div>
        {isOpen ? <div data-ego-ok-print-self-help-detail>{guidanceBody}</div> : null}
        {!isOpen ? (
          <div
            className="hidden"
            data-ego-ok-print-collapsed-fallback
            data-ego-ok-print-self-help-detail
            aria-hidden
          >
            {guidanceBodyCollapsedPrint}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/** 자율치료 탭·속마음 분석 등 — teal 「내담자 자율치료」 블록 */
export function ClientSelfHelpTherapyTealSection({
  examples,
  instruction,
  layout = 'list',
  subtitleTopicMode = 'innerMind',
  className = '',
  blockPrint,
  therapyPrintScopeId,
  therapyPrintTitlePrefix,
  printContextHeader,
  printSectionBelowLabel,
  selfHelpPrintBlockId,
  onSelfHelpPrintBefore,
  guideToggleLabels,
  singleGuideStartsClosed,
}: {
  examples: ClientTherapyExampleItem[];
  instruction?: string;
  /** list: 자율치료 탭(복수 주제) · single: 속마음·부정성 행당 주제 1개 */
  layout?: 'list' | 'single';
  /** 6~10 → 속마음 상세보기 — 실천예제 접힌 상태로 시작 */
  singleGuideStartsClosed?: boolean;
  subtitleTopicMode?: 'innerMind' | 'polarity';
  className?: string;
  blockPrint?: {
    id: string;
    title: string;
    subtitle?: string;
    omitSectionHeadingInBundle?: boolean;
    documentHeadingSuffix?: string;
  };
  /** 펼침 시 하위(실천·실전·예상) 인쇄 토글 id 접두 */
  therapyPrintScopeId?: string;
  therapyPrintTitlePrefix?: string;
  printContextHeader?: ReactNode;
  /** 인쇄 시 「내담자 자율치료」 라벨 아래 — 자아 번호·겉/속·차이 */
  printSectionBelowLabel?: ReactNode;
  selfHelpPrintBlockId?: string;
  onSelfHelpPrintBefore?: () => void;
  guideToggleLabels?: { open: string; close: string };
}) {
  const registerParentChildren = useEgoOkReportBlockPrintOptional()?.registerParentChildren;
  const unregisterParentChildren = useEgoOkReportBlockPrintOptional()?.unregisterParentChildren;
  const printCtx = useEgoOkReportBlockPrintOptional();
  const [singleGuideOpen, setSingleGuideOpen] = useState(false);
  const sectionBlockRef = useRef<HTMLDivElement>(null);
  const parentPrintSelected = blockPrint?.id ? (printCtx?.isSelected(blockPrint.id) ?? false) : false;

  useLayoutEffect(() => {
    if (!blockPrint?.id || !therapyPrintScopeId || !registerParentChildren || !unregisterParentChildren) {
      return;
    }
    const childIds = buildTherapySubPrintBlockIdsForExamples(therapyPrintScopeId, examples);
    registerParentChildren(blockPrint.id, childIds);
    return () => unregisterParentChildren(blockPrint.id);
  }, [
    blockPrint?.id,
    examples,
    registerParentChildren,
    therapyPrintScopeId,
    unregisterParentChildren,
  ]);

  const isSingle = layout === 'single';
  const singleTopicKey = isSingle && examples[0] ? examples[0].title : '';
  const guideStartsClosed = singleGuideStartsClosed ?? isSingle;

  useEffect(() => {
    if (!isSingle || !guideStartsClosed) return;
    setSingleGuideOpen(false);
  }, [guideStartsClosed, isSingle, singleTopicKey]);

  useLayoutEffect(() => {
    if (!isSingle || !parentPrintSelected || examples.length === 0) return;
    if (guideStartsClosed) return;
    setSingleGuideOpen(true);
  }, [examples.length, guideStartsClosed, isSingle, parentPrintSelected]);

  if (examples.length === 0) return null;
  const sectionLabel = isSingle
    ? '내담자 자율치료'
    : '내담자 자율치료 — 읽어 주고, 이번 주 한 가지만 정하기';
  const lead =
    instruction ??
    (isSingle ? CLIENT_THERAPY_SINGLE_TOPIC_INSTRUCTION : CLIENT_THERAPY_DOMAIN_INSTRUCTION);

  const printLead =
    blockPrint && isSingle && examples[0] ? (
      <TherapyGuidancePrintPreface
        example={examples[0]}
        subtitleTopicMode={subtitleTopicMode}
        instruction={lead}
        withInstruction
        sectionLabel={blockPrint?.documentHeadingSuffix ? undefined : sectionLabel}
        sectionBelowLabel={printSectionBelowLabel}
      />
    ) : null;

  return (
    <SelfHelpSubsection
      label={sectionLabel}
      variant="teal"
      className={className}
      blockPrint={blockPrint}
      printContextHeader={printContextHeader}
      printLead={printLead}
      scrollAnchorRef={isSingle ? sectionBlockRef : undefined}
    >
      <p
        className="text-sm leading-relaxed text-slate-200"
        {...(isSingle ? { 'data-ego-ok-no-print': true } : {})}
      >
        {lead}
      </p>
      <ClientTherapyExamplesList
        examples={examples}
        titleVariant={isSingle ? 'subtitle' : 'numbered'}
        subtitleTopicMode={subtitleTopicMode}
        therapyPrintScopeId={therapyPrintScopeId}
        therapyPrintTitlePrefix={therapyPrintTitlePrefix}
        parentSelfHelpPrintId={isSingle ? undefined : blockPrint?.id}
        clientInstruction={lead}
        controlledOpenIndex={isSingle ? (singleGuideOpen ? 0 : null) : undefined}
        onControlledOpenIndexChange={
          isSingle ? (index) => setSingleGuideOpen(index === 0) : undefined
        }
        hideCardGuideToggle={isSingle}
        selfHelpPrintBlockId={selfHelpPrintBlockId}
        onSelfHelpPrintBefore={() => {
          if (isSingle) setSingleGuideOpen(true);
          onSelfHelpPrintBefore?.();
        }}
        guideScrollBlockRef={isSingle ? sectionBlockRef : undefined}
        guideToggleLabels={guideToggleLabels}
      />
    </SelfHelpSubsection>
  );
}

function ClientTherapyExamplesList({
  examples,
  titleVariant = 'numbered',
  subtitleTopicMode = 'innerMind',
  therapyPrintScopeId,
  therapyPrintTitlePrefix,
  parentSelfHelpPrintId,
  clientInstruction,
  controlledOpenIndex,
  onControlledOpenIndexChange,
  hideCardGuideToggle = false,
  selfHelpPrintBlockId,
  onSelfHelpPrintBefore,
  guideScrollBlockRef,
  guideToggleLabels,
}: {
  examples: ClientTherapyExampleItem[];
  titleVariant?: 'numbered' | 'subtitle';
  subtitleTopicMode?: 'innerMind' | 'polarity';
  therapyPrintScopeId?: string;
  therapyPrintTitlePrefix?: string;
  /** 대표 인쇄 선택 시 자율치료 안내 자동 펼침 */
  parentSelfHelpPrintId?: string;
  clientInstruction?: string;
  controlledOpenIndex?: number | null;
  onControlledOpenIndexChange?: (index: number | null) => void;
  hideCardGuideToggle?: boolean;
  selfHelpPrintBlockId?: string;
  onSelfHelpPrintBefore?: () => void;
  guideScrollBlockRef?: RefObject<HTMLDivElement | null>;
  guideToggleLabels?: { open: string; close: string };
}) {
  const [internalOpenIndex, setInternalOpenIndex] = useState<number | null>(null);
  const controlled = controlledOpenIndex !== undefined;
  const openIndex = controlled ? controlledOpenIndex : internalOpenIndex;
  const printCtx = useEgoOkReportBlockPrintOptional();
  const parentPrintSelected = parentSelfHelpPrintId
    ? (printCtx?.isSelected(parentSelfHelpPrintId) ?? false)
    : false;
  const isSingleTopic = titleVariant === 'subtitle';

  const mergedExamples = useMemo(() => mergeSimilarClientTherapyExamples(examples), [examples]);

  useLayoutEffect(() => {
    if (controlled || !isSingleTopic || !parentPrintSelected || mergedExamples.length === 0) return;
    setInternalOpenIndex(0);
  }, [controlled, isSingleTopic, mergedExamples.length, parentPrintSelected]);

  const toggleAt = (index: number) => {
    const next = openIndex === index ? null : index;
    if (controlled) {
      onControlledOpenIndexChange?.(next);
    } else {
      setInternalOpenIndex(next);
    }
  };

  if (mergedExamples.length === 0) return null;

  return (
    <ul
      className="mt-3 space-y-2"
      {...(hideCardGuideToggle ? { 'data-ego-ok-print-self-help-detail': 'true' } : {})}
    >
      {mergedExamples.map((example, index) => {
        const isOpen = openIndex === index;
        return (
          <ClientTherapyExampleCard
            key={`${example.title}-${index}`}
            example={example}
            index={index}
            isOpen={isOpen}
            onToggle={() => toggleAt(index)}
            titleVariant={titleVariant}
            subtitleTopicMode={subtitleTopicMode}
            therapyPrintScopeId={therapyPrintScopeId}
            printTitlePrefix={therapyPrintTitlePrefix}
            clientInstruction={clientInstruction}
            hideGuideToggleOnCard={hideCardGuideToggle}
            selfHelpPrintBlockId={selfHelpPrintBlockId}
            onSelfHelpPrintBefore={onSelfHelpPrintBefore}
            guideScrollBlockRef={guideScrollBlockRef}
            guideToggleLabels={guideToggleLabels}
          />
        );
      })}
    </ul>
  );
}

/** CP~AC 요약 포스터 ④ 자율치료 — 자율치료 탭과 동일 본문 */
export function ScaleSelfHelpTherapyPosterBody({
  plan,
  showClientSection = true,
}: {
  plan: SelfHelpTherapyScalePlan;
  showClientSection?: boolean;
}) {
  const clientBlock = formatClientTasksForCounselor(plan.scaleId, plan.clientTasks, {
    inRecommended: plan.inRecommended,
  });
  const observation = filterCounselObservationForEgoScale(plan.scaleId, plan.summary, plan.guidanceLines);

  return (
    <SelfHelpTherapyBlockBody
      stageLeadIn={formatCurrentStageStageOnlyLeadIn(rawScoreToPlus243Tier(plan.raw))}
      summary={observation.summary}
      guidanceLines={observation.guidanceLines}
      counselorTasks={plan.counselorTasks}
      clientInstruction={clientBlock.instruction}
      clientTherapyExamples={plan.clientTherapyExamples}
      showClientSection={showClientSection}
    />
  );
}

function CounselorScaleBlock({
  index,
  plan,
  isOpen,
  onToggleOpen,
  forceOpen,
  hideClientTherapySection = false,
}: {
  index: number;
  plan: SelfHelpTherapyScalePlan;
  isOpen: boolean;
  onToggleOpen: () => void;
  forceOpen?: boolean;
  hideClientTherapySection?: boolean;
}) {
  const name = EGO_ENERGY_DISPLAY_NAMES[plan.scaleId];
  const band = formatCompactPlus243BandLabel(plan);

  return (
    <SelfHelpCollapsibleSection
      sectionKey={plan.scaleId}
      isOpen={isOpen}
      onToggle={onToggleOpen}
      forceOpen={forceOpen}
      indexLabel={`${index}.`}
      headerBadge={band}
      title={
        <>
          {plan.scaleId} · {name}
        </>
      }
    >
      <div className="pt-4">
        <ScaleSelfHelpTherapyPosterBody plan={plan} showClientSection={!hideClientTherapySection} />
      </div>
    </SelfHelpCollapsibleSection>
  );
}

function CounselorDomainBlock({
  index,
  plan,
  isOpen,
  onToggleOpen,
}: {
  index: number;
  plan: SelfHelpTherapyDomainPlan;
  isOpen: boolean;
  onToggleOpen: () => void;
}) {
  return (
    <SelfHelpCollapsibleSection
      sectionKey={plan.domain}
      isOpen={isOpen}
      onToggle={onToggleOpen}
      indexLabel={`${index}.`}
      headerBadge={plan.headerBadge}
      title={plan.title}
    >
      <div className="pt-4">
        <SelfHelpTherapyBlockBody
          stageLeadIn={plan.stageLeadIn}
          summary={plan.summary}
          guidanceLines={plan.guidanceLines}
          counselorTasks={plan.counselorTasks}
          clientInstruction={CLIENT_THERAPY_DOMAIN_INSTRUCTION}
          clientTherapyExamples={plan.clientTherapyExamples}
        />
      </div>
    </SelfHelpCollapsibleSection>
  );
}

function pairNoteVariant(line: string): 'indigo' | 'amber' | 'violet' {
  if (line.startsWith('CP↔NP')) return 'indigo';
  if (line.startsWith('FC↔AC')) return 'amber';
  return 'violet';
}

export function EgoOkSelfHelpTherapyPanel({
  egogram,
  report,
  embedMode = false,
  focusScaleId = null,
  omitAdultPairLine = false,
}: {
  egogram: EgoOkScaleScore[];
  report?: EgoOkReport;
  embedMode?: boolean;
  focusScaleId?: EgoScaleId | null;
  omitAdultPairLine?: boolean;
}) {
  const plans = useMemo(() => {
    const byId = Object.fromEntries(egogram.map((s) => [s.id, s]));
    const unsorted = SCALE_ORDER.flatMap((id) => {
      const s = byId[id];
      return s ? [buildSelfHelpTherapyScalePlan(s, egogram)] : [];
    });
    return sortSelfHelpTherapyPlansByCounselPriority(unsorted);
  }, [egogram]);
  const [openBlock, setOpenBlock] = useState<SelfHelpPanelBlockKey | null>(null);
  const domainPlans = useMemo(() => {
    if (!report) return null;
    return [
      buildSelfHelpInnerMindTherapyPlan(report),
      buildSelfHelpPolarityTherapyPlan(report),
      buildSelfHelpLifeTherapyPlan(report),
    ];
  }, [report]);
  const pairNotes = buildCounselorPairAndAdultGuidance(egogram).filter(
    (line) => !(omitAdultPairLine && line.startsWith('A(')),
  );
  const visiblePlans =
    embedMode && focusScaleId
      ? plans.filter((p) => p.scaleId === focusScaleId)
      : embedMode
        ? []
        : plans;

  const showSupplementary = !embedMode && domainPlans != null;
  const domainStartIndex = visiblePlans.length + (pairNotes.length > 0 && !embedMode ? 1 : 0);

  const toggleBlock = (key: SelfHelpPanelBlockKey) => {
    setOpenBlock((prev) => (selfHelpBlockKeyEquals(prev, key) ? null : key));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {!embedMode ? (
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-indigo-950/40 px-5 py-4">
          <p className="text-sm leading-relaxed text-slate-300">
            <span className="font-semibold text-white">상담사용</span> 자율치료 안내입니다. 243+플러스 9단계(1~9, 권장 4~6) 기준,
            블록은 <span className="font-semibold text-amber-200/90">상담 진행 순서</span>와 같이 다룰 우선순으로 정렬됩니다.
            권장은 <span className="font-semibold text-emerald-200/90">권장구간</span>입니다. 각 블록 오른쪽{' '}
            <span className="text-slate-200">「상세보기 열기」</span>·실천 주제 옆{' '}
            <span className="text-slate-200">「상세보기 열기」</span>를 누르면 요약·이유·예상 효과를 볼 수 있습니다.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-5">
        {visiblePlans.map((plan, idx) => {
          const forceOpen = embedMode && focusScaleId === plan.scaleId;
          const blockKey: SelfHelpPanelBlockKey = { kind: 'scale', scaleId: plan.scaleId };
          return (
            <CounselorScaleBlock
              key={plan.scaleId}
              index={idx + 1}
              plan={plan}
              isOpen={selfHelpBlockKeyEquals(openBlock, blockKey)}
              onToggleOpen={() => toggleBlock(blockKey)}
              forceOpen={forceOpen}
              hideClientTherapySection={embedMode && focusScaleId === plan.scaleId}
            />
          );
        })}

        {(!embedMode || (embedMode && !focusScaleId)) && pairNotes.length > 0 ? (
          <SelfHelpCollapsibleSection
            sectionKey="pair"
            isOpen={selfHelpBlockKeyEquals(openBlock, { kind: 'pair' })}
            onToggle={() => toggleBlock({ kind: 'pair' })}
            title="CP↔NP · FC↔AC · A(어른) 조율"
          >
            <div className="space-y-2 pt-4">
              {pairNotes.map((line) => (
                <SelfHelpSubsection
                  key={line}
                  label={line.split(':')[0] ?? '조율'}
                  variant={pairNoteVariant(line)}
                  className="!mt-0"
                >
                  <p className="text-sm leading-relaxed text-slate-200">
                    {line.includes(':') ? line.slice(line.indexOf(':') + 1).trim() : line}
                  </p>
                </SelfHelpSubsection>
              ))}
            </div>
          </SelfHelpCollapsibleSection>
        ) : null}

        {showSupplementary && domainPlans
          ? domainPlans.map((domainPlan, i) => {
              const blockKey: SelfHelpPanelBlockKey = { kind: domainPlan.domain };
              return (
                <CounselorDomainBlock
                  key={domainPlan.domain}
                  index={domainStartIndex + i + 1}
                  plan={domainPlan}
                  isOpen={selfHelpBlockKeyEquals(openBlock, blockKey)}
                  onToggleOpen={() => toggleBlock(blockKey)}
                />
              );
            })
          : null}
      </div>
    </div>
  );
}
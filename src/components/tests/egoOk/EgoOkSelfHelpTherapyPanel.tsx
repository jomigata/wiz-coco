'use client';

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import EgoOkEgogramPolarityPanel from '@/components/tests/egoOk/EgoOkEgogramPolarityPanel';
import EgoOkInnerMindPanel from '@/components/tests/egoOk/EgoOkInnerMindPanel';
import EgoOkLifePositionPanel from '@/components/tests/egoOk/EgoOkLifePositionPanel';
import { scrollReportPanelElementToVisibleTop } from '@/components/tests/egoOk/egoOkReportTabNav';
import { sortSelfHelpTherapyPlansByCounselPriority } from '@/lib/egoOkCounselSessionFlow';
import type { InnerMindPair } from '@/lib/egoOkInnerMind';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  buildCounselorPairAndAdultGuidance,
  buildSelfHelpTherapyScalePlan,
  formatClientTasksForCounselor,
  type ClientTherapyExampleItem,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import {
  collectClientTherapyTermsForExample,
  filterTermsPresentInText,
  resolveClientTherapyTermPopup,
  segmentTitleWithTerms,
} from '@/lib/egoOkClientTherapyTermPopups';
import { formatCurrentStageStageOnlyLeadIn, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { ClientTherapyTermPopupOverlay } from '@/components/tests/egoOk/ClientTherapyTermPopupOverlay';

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
  if (label === '권장구간') return 'text-emerald-300/90';
  if (label === '부족') return 'text-sky-300/90';
  return 'text-amber-300/90';
}

function guidanceTone(line: string): string {
  if (line.includes('주의:')) return 'text-amber-100/90';
  if (line.includes('권장:')) return 'text-emerald-100/85';
  return 'text-slate-300';
}

function DetailToggleChip({ open }: { open: boolean }) {
  return (
    <span
      className="shrink-0 inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-violet-950/40 px-2.5 py-1 text-xs font-medium text-violet-200"
      aria-hidden
    >
      {open ? '접기' : '상세보기'}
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

type ActiveTermPopup = { exampleIndex: number; term: string };

const termLinkClass =
  'mx-0 inline cursor-pointer border-0 bg-transparent p-0 font-inherit text-inherit underline decoration-teal-400/80 decoration-2 underline-offset-[3px] hover:text-teal-100 hover:decoration-teal-300';

function ClientTherapyStepText({
  step,
  exampleIndex,
  exampleTerms,
  activePopup,
  onTermPress,
}: {
  step: string;
  exampleIndex: number;
  exampleTerms: string[];
  activePopup: ActiveTermPopup | null;
  onTermPress: (term: string) => void;
}) {
  const inStep = filterTermsPresentInText(step, exampleTerms);
  const segments = segmentTitleWithTerms(step, inStep);
  if (inStep.length === 0) return <>{step}</>;

  return (
    <>
      {segments.map((seg, segIdx) =>
        seg.type === 'term' ? (
          <button
            key={`${seg.value}-${segIdx}`}
            type="button"
            className={`${termLinkClass} ${
              activePopup?.exampleIndex === exampleIndex && activePopup.term === seg.value
                ? 'text-teal-100 decoration-teal-300'
                : ''
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onTermPress(seg.value);
            }}
          >
            {seg.value}
          </button>
        ) : (
          <span key={`t-${segIdx}`}>{seg.value}</span>
        ),
      )}
    </>
  );
}

function ClientTherapyExamplesList({ examples }: { examples: ClientTherapyExampleItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activePopup, setActivePopup] = useState<ActiveTermPopup | null>(null);

  const popupContent = useMemo(() => {
    if (activePopup == null) return null;
    const example = examples[activePopup.exampleIndex];
    if (!example) return null;
    return resolveClientTherapyTermPopup(activePopup.term, example);
  }, [activePopup, examples]);

  if (examples.length === 0) return null;

  return (
    <>
      <ul className="mt-3 space-y-2">
        {examples.map((example, index) => {
          const isOpen = openIndex === index;
          const exampleTerms = collectClientTherapyTermsForExample(example);
          return (
            <li key={`${example.title}-${index}`} className="rounded-lg border border-white/10 bg-black/20">
              <div className="flex items-start justify-between gap-2 p-2.5">
                <p className="min-w-0 flex-1 text-sm leading-snug text-slate-200">
                  「{example.title}」
                </p>
                <button
                  type="button"
                  className="shrink-0 rounded-md border border-teal-400/40 bg-teal-950/50 px-2.5 py-1 text-xs font-medium text-teal-100 hover:border-teal-300/55 hover:bg-teal-900/45"
                  aria-expanded={isOpen}
                  onClick={() => {
                    setOpenIndex((prev) => (prev === index ? null : index));
                    setActivePopup(null);
                  }}
                >
                  {isOpen ? '닫기' : '진행 방법'}
                </button>
              </div>
              {isOpen ? (
                <div className="border-t border-white/10 px-3 pb-3 pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">치료 설명</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    <ClientTherapyStepText
                      step={example.playbook.purpose}
                      exampleIndex={index}
                      exampleTerms={exampleTerms}
                      activePopup={activePopup}
                      onTermPress={(term) => setActivePopup({ exampleIndex: index, term })}
                    />
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-teal-300/75">단계별 진행</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    치료명·놀이명·기법 등 밑줄 단어만 누르면 상세 설명과 사례 팝업이 열립니다.
                  </p>
                  <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
                    {example.playbook.steps.map((step) => (
                      <li key={step.slice(0, 48)}>
                        <ClientTherapyStepText
                          step={step}
                          exampleIndex={index}
                          exampleTerms={exampleTerms}
                          activePopup={activePopup}
                          onTermPress={(term) => setActivePopup({ exampleIndex: index, term })}
                        />
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {popupContent ? (
        <ClientTherapyTermPopupOverlay content={popupContent} onClose={() => setActivePopup(null)} />
      ) : null}
    </>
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
  const clientBlock = formatClientTasksForCounselor(plan.scaleId, plan.clientTasks, {
    inRecommended: plan.inRecommended,
  });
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
      <p className="pt-4 text-sm font-medium leading-snug text-slate-200">
        {formatCurrentStageStageOnlyLeadIn(rawScoreToPlus243Tier(plan.raw))}
      </p>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-violet-300/80">상담 관찰 · 설명</p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{plan.summary}</p>

      {plan.guidanceLines.length > 0 ? (
        <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
          {plan.guidanceLines.map((line) => (
            <li key={line} className={`text-sm leading-relaxed ${guidanceTone(line)}`}>
              {line}
            </li>
          ))}
        </ul>
      ) : null}

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-violet-300/80">상담사가 할 일</p>
      <ul className="mt-2 space-y-2">
        {plan.counselorTasks.map((line) => (
          <li
            key={line}
            className="flex gap-2 text-sm leading-relaxed text-slate-300 before:mt-2 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-violet-400/80 before:content-['']"
          >
            <span>{line}</span>
          </li>
        ))}
      </ul>

      {!hideClientTherapySection && plan.clientTherapyExamples.length > 0 ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/80">
            내담자 자율치료 — 상담사 설명·과제 전달
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{clientBlock.instruction}</p>
          <ClientTherapyExamplesList examples={plan.clientTherapyExamples} />
        </div>
      ) : null}
    </SelfHelpCollapsibleSection>
  );
}

export function EgoOkSelfHelpTherapyPanel({
  egogram,
  report,
  innerMindPairs,
  okBarFills,
  embedMode = false,
  focusScaleId = null,
  omitAdultPairLine = false,
}: {
  egogram: EgoOkScaleScore[];
  report?: EgoOkReport;
  innerMindPairs?: InnerMindPair[];
  okBarFills?: Record<OkScaleId, string>;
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
  const defaultOpenScale = plans[0]?.scaleId ?? 'CP';
  const [openBlock, setOpenBlock] = useState<SelfHelpPanelBlockKey | null>(
    !embedMode ? { kind: 'scale', scaleId: defaultOpenScale } : null,
  );
  const pairNotes = buildCounselorPairAndAdultGuidance(egogram).filter(
    (line) => !(omitAdultPairLine && line.startsWith('A(')),
  );
  const visiblePlans =
    embedMode && focusScaleId
      ? plans.filter((p) => p.scaleId === focusScaleId)
      : embedMode
        ? []
        : plans;

  const showSupplementary = !embedMode && report != null && innerMindPairs != null && okBarFills != null;

  const toggleBlock = (key: SelfHelpPanelBlockKey) => {
    setOpenBlock((prev) => (selfHelpBlockKeyEquals(prev, key) ? null : key));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {!embedMode ? (
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-indigo-950/40 px-5 py-4">
          <p className="text-sm leading-relaxed text-slate-300">
            <span className="font-semibold text-white">상담사용</span> 자율치료 안내입니다. 243+플러스 9단계(A9~C1) 기준,
            블록은 <span className="font-semibold text-amber-200/90">상담 진행 순서</span>와 같이 다룰 우선순으로 정렬됩니다.
            권장은 <span className="font-semibold text-emerald-200/90">권장구간</span>입니다. 예시 오른쪽{' '}
            <span className="text-slate-200">「진행 방법」</span>으로 단계를 펼친 뒤, 단계 안{' '}
            <span className="text-slate-200 underline decoration-teal-400/60 underline-offset-2">밑줄 단어</span>
            로 상세·사례를 볼 수 있습니다.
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
            title="CP↔NP · FC↔AC · A(어른) 조율 (상담 설명용)"
          >
            <ul className="space-y-3 pt-4">
              {pairNotes.map((line) => (
                <li key={line} className="text-sm leading-relaxed text-slate-300">
                  {line}
                </li>
              ))}
            </ul>
          </SelfHelpCollapsibleSection>
        ) : null}

        {showSupplementary ? (
          <>
            <SelfHelpCollapsibleSection
              sectionKey="inner"
              isOpen={selfHelpBlockKeyEquals(openBlock, { kind: 'inner' })}
              onToggle={() => toggleBlock({ kind: 'inner' })}
              title="속마음 분석"
              headerBadge="겉·속 비교"
            >
              <div className="pt-2">
                <EgoOkInnerMindPanel pairs={innerMindPairs} compactTab />
              </div>
            </SelfHelpCollapsibleSection>

            <SelfHelpCollapsibleSection
              sectionKey="polarity"
              isOpen={selfHelpBlockKeyEquals(openBlock, { kind: 'polarity' })}
              onToggle={() => toggleBlock({ kind: 'polarity' })}
              title="부정성 분석"
              headerBadge="긍정·부정 비율"
            >
              <div className="pt-2">
                <EgoOkEgogramPolarityPanel egogram={report.egogram} report={report} compactTab />
              </div>
            </SelfHelpCollapsibleSection>

            <SelfHelpCollapsibleSection
              sectionKey="life"
              isOpen={selfHelpBlockKeyEquals(openBlock, { kind: 'life' })}
              onToggle={() => toggleBlock({ kind: 'life' })}
              title="인생태도"
              headerBadge={report.lifePosition.kind}
            >
              <div className="pt-2">
                <EgoOkLifePositionPanel report={report} okBarFills={okBarFills} compactTab />
              </div>
            </SelfHelpCollapsibleSection>
          </>
        ) : null}
      </div>
    </div>
  );
}
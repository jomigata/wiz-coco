'use client';

import { useState, type MouseEvent } from 'react';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  buildCounselorPairAndAdultGuidance,
  buildSelfHelpTherapyScalePlan,
  formatClientTasksForCounselor,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import { formatCurrentStageStageOnlyLeadIn, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';

const SCALE_ORDER: EgoOkScaleScore['id'][] = ['CP', 'NP', 'A', 'FC', 'AC'];

function guidanceTone(line: string): string {
  if (line.includes('주의:')) return 'text-amber-100/90';
  if (line.includes('권장:')) return 'text-emerald-100/85';
  return 'text-slate-300';
}

function DetailToggleButton({
  open,
  onPress,
}: {
  open: boolean;
  onPress: (e: MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-violet-300/90 underline-offset-2 hover:text-violet-200 hover:underline"
      aria-expanded={open}
      onClick={onPress}
    >
      {open ? '상세 접기' : '상세보기'}
    </button>
  );
}

function CounselorScaleBlock({
  index,
  plan,
  defaultOpen = false,
  forceOpen,
  hideClientTherapySection = false,
}: {
  index: number;
  plan: SelfHelpTherapyScalePlan;
  defaultOpen?: boolean;
  /** 상담 순서 등 — 해당 자아만 펼침 */
  forceOpen?: boolean;
  /** 상담 순서 상세 — 내담자 자율치료(「」과제) 블록 숨김 */
  hideClientTherapySection?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || forceOpen === true);
  const name = EGO_ENERGY_DISPLAY_NAMES[plan.scaleId];
  const clientBlock = formatClientTasksForCounselor(plan.scaleId, plan.clientTasks);
  const isOpen = forceOpen === true ? true : open;

  const toggle = () => {
    if (forceOpen) return;
    setOpen((v) => !v);
  };

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] shadow-sm ring-1 ring-white/5">
      <header
        className={`flex flex-wrap items-start justify-between gap-2 p-5 pb-4 ${
          forceOpen ? '' : 'cursor-pointer hover:bg-white/[0.02]'
        }`}
        role={forceOpen ? undefined : 'button'}
        tabIndex={forceOpen ? undefined : 0}
        aria-expanded={isOpen}
        onClick={forceOpen ? undefined : toggle}
        onKeyDown={
          forceOpen
            ? undefined
            : (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggle();
                }
              }
        }
      >
        <h4 className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-lg font-bold tracking-tight text-white sm:text-xl">
          <span className="font-mono text-base font-extrabold text-violet-300 tabular-nums">{index}.</span>
          <span>
            {plan.scaleId} · {name}
          </span>
        </h4>
        {!forceOpen ? (
          <DetailToggleButton
            open={isOpen}
            onPress={(e) => {
              e.stopPropagation();
              toggle();
            }}
          />
        ) : null}
      </header>

      {isOpen ? (
        <div className="border-t border-white/10 px-5 pb-5">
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

          {!hideClientTherapySection && clientBlock.practiceTopics.length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/80">
                내담자 자율치료 — 상담사 설명·과제 전달
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{clientBlock.instruction}</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
                {clientBlock.practiceTopics.map((topic) => (
                  <li key={topic.slice(0, 48)}>
                    <span className="text-slate-200">「{topic}」</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function EgoOkSelfHelpTherapyPanel({
  egogram,
  embedMode = false,
  focusScaleId = null,
  omitAdultPairLine = false,
}: {
  egogram: EgoOkScaleScore[];
  /** 상담 순서 등 — 한 자아만 전체 표시 */
  embedMode?: boolean;
  focusScaleId?: EgoScaleId | null;
  /** 상담 순서 CP↔NP·FC↔AC 상세 — A(어른) 조율 줄 제외 */
  omitAdultPairLine?: boolean;
}) {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const plans = SCALE_ORDER.flatMap((id) => {
    const s = byId[id];
    return s ? [buildSelfHelpTherapyScalePlan(s, egogram)] : [];
  });
  const pairNotes = buildCounselorPairAndAdultGuidance(egogram).filter(
    (line) => !(omitAdultPairLine && line.startsWith('A(')),
  );
  const visiblePlans =
    embedMode && focusScaleId
      ? plans.filter((p) => p.scaleId === focusScaleId)
      : embedMode
        ? []
        : plans;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {!embedMode ? (
        <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-indigo-950/40 px-5 py-4">
          <p className="text-sm leading-relaxed text-slate-300">
            <span className="font-semibold text-white">상담사용</span> 대책 안내입니다. 243+플러스 9단계(A9~C1) 기준,
            권장은 <span className="font-semibold text-emerald-200/90">권장구간 (4,5,6단계)</span>입니다. 내담자 자율치료는 아래처럼{' '}
            <span className="text-slate-200">설명하고 과제로 정하는 방식</span>으로 적었습니다.
          </p>
        </div>
      ) : null}

      {(!embedMode || (embedMode && !focusScaleId)) && pairNotes.length > 0 ? (
        <section className="rounded-2xl border border-indigo-500/30 bg-indigo-950/25 p-5">
          <h3 className="text-base font-semibold text-indigo-100">
            CP↔NP · FC↔AC · A(어른) 조율 (상담 설명용)
          </h3>
          <ul className="mt-3 space-y-3">
            {pairNotes.map((line) => (
              <li key={line} className="text-sm leading-relaxed text-slate-300">
                {line}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-col gap-5">
        {visiblePlans.map((plan) => {
          const index = SCALE_ORDER.indexOf(plan.scaleId) + 1;
          return (
            <CounselorScaleBlock
              key={plan.scaleId}
              index={index}
              plan={plan}
              defaultOpen={!embedMode && index === 1}
              forceOpen={embedMode && focusScaleId === plan.scaleId}
              hideClientTherapySection={embedMode && focusScaleId === plan.scaleId}
            />
          );
        })}
      </div>
    </div>
  );
}
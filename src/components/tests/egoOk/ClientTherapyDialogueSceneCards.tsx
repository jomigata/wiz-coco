'use client';

import { useMemo, useRef } from 'react';
import {
  parseDialogueScene,
  type ClientTherapyDialogueRole,
} from '@/lib/egoOkClientTherapyDialogueScene';
import type { ClientTherapyDialogueTopicGroup } from '@/lib/egoOkClientTherapyTermPopups';

const ROLE_LABEL_CLASS: Record<ClientTherapyDialogueRole, string> = {
  상담사: 'bg-violet-500/25 text-violet-100 ring-violet-400/30',
  내담자: 'bg-teal-500/25 text-teal-50 ring-teal-400/35',
  상대자: 'bg-amber-500/20 text-amber-50 ring-amber-400/30',
  나레이션: 'bg-slate-600/40 text-slate-300 ring-white/10',
};

export function DialogueSceneCard({
  index,
  sample,
  listRef,
  labelPrefix = '실천',
}: {
  index: number;
  sample: string;
  listRef?: (el: HTMLLIElement | null) => void;
  labelPrefix?: string;
}) {
  const { contextLabel, lines } = parseDialogueScene(sample);

  return (
    <li
      ref={listRef}
      id={listRef ? `client-therapy-scene-${index + 1}` : undefined}
      className="list-none scroll-mt-4"
    >
      <article className="rounded-xl border border-white/10 bg-slate-800/40 p-3.5 sm:p-4">
        <p className="text-xs font-bold tracking-wide text-teal-200/95">
          {labelPrefix} {index + 1}
          {contextLabel ? (
            <span className="ml-1.5 font-semibold text-slate-300">· {contextLabel}</span>
          ) : null}
        </p>
        <ul className="mt-3 space-y-2.5 border-t border-white/5 pt-3">
          {lines.map((line, lineIdx) => (
            <li
              key={`${index}-${lineIdx}-${line.role}`}
              className="flex gap-2.5 text-sm leading-relaxed [word-break:keep-all]"
            >
              <span
                className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ${ROLE_LABEL_CLASS[line.role]}`}
              >
                {line.role}
              </span>
              <span
                className={
                  line.role === '나레이션'
                    ? 'min-w-0 italic text-slate-400'
                    : 'min-w-0 text-slate-100'
                }
              >
                {line.text}
              </span>
            </li>
          ))}
        </ul>
      </article>
    </li>
  );
}

/** 진행 방법 펼침 하단 — 주제당 서로 다른 상담·실천 사례 3가지 */
export function ClientTherapyInlineDialogueScenes({
  topicGroups,
}: {
  topicGroups: ClientTherapyDialogueTopicGroup[];
}) {
  const sceneRefs = useRef<(HTMLLIElement | null)[]>([]);

  const flat = useMemo(() => {
    const out: Array<{ topic: string; scene: string; flatIndex: number }> = [];
    let flatIndex = 0;
    for (const g of topicGroups) {
      for (const scene of g.scenes) {
        out.push({ topic: g.topic, scene, flatIndex });
        flatIndex += 1;
      }
    }
    return out;
  }, [topicGroups]);

  if (flat.length === 0) return null;

  return (
    <section className="mt-4 border-t border-amber-400/25 pt-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">상황으로 읽기 (실천 3가지)</p>
        <div className="flex items-center gap-1.5" role="group" aria-label={`실천 ${flat.length}개`}>
          {flat.map((item) => (
            <button
              key={item.flatIndex}
              type="button"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal-400/45 bg-teal-500/25 text-[11px] font-bold tabular-nums text-teal-50 shadow-sm shadow-teal-950/30 transition-colors hover:border-teal-300/55 hover:bg-teal-500/40"
              aria-label={`실천 ${item.flatIndex + 1}로 이동`}
              onClick={() =>
                sceneRefs.current[item.flatIndex]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
              }
            >
              {item.flatIndex + 1}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        위에서 읽은 순서를, <span className="text-slate-400">상담 → 일상 → 저녁 메모</span>처럼 내담자가 직접 하는 흐름으로 옮긴 예시입니다. 그대로 따라 하지 않아도 됩니다.
      </p>
      <ul className="mt-3 space-y-4">
        {topicGroups.map((group) => (
          <li key={group.topic} className="list-none">
            <p className="mb-2.5 text-xs font-semibold leading-snug text-violet-200/95">
              주제 <span className="text-violet-100">「{group.topic}」</span>
            </p>
            <ul className="space-y-3">
              {group.scenes.map((scene, caseIndex) => {
                const flatIndex = flat.find(
                  (f) => f.topic === group.topic && f.scene === scene,
                )?.flatIndex;
                return (
                  <DialogueSceneCard
                    key={`${group.topic}-${caseIndex}-${scene.slice(0, 32)}`}
                    index={caseIndex}
                    sample={scene}
                    labelPrefix="실천"
                    listRef={
                      flatIndex == null
                        ? undefined
                        : (el) => {
                            sceneRefs.current[flatIndex] = el;
                          }
                    }
                  />
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
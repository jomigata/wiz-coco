'use client';

import { Fragment, useMemo, useRef } from 'react';
import {
  isSimilarDialogueScene,
  parseDialogueScene,
  type ClientTherapyDialogueRole,
} from '@/lib/egoOkClientTherapyDialogueScene';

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
  labelPrefix = '장면',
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

export type ClientTherapyDialogueSceneGroup = { term: string; scenes: string[] };

/** 진행 방법 펼침 하단 — 용어별 상담·실천 장면 전체 */
export function ClientTherapyInlineDialogueScenes({
  groups,
}: {
  groups: ClientTherapyDialogueSceneGroup[];
}) {
  const sceneRefs = useRef<(HTMLLIElement | null)[]>([]);

  const flat = useMemo(() => {
    const out: Array<{ term: string; scene: string }> = [];
    for (const g of groups) {
      for (const scene of g.scenes) {
        if (out.some((item) => isSimilarDialogueScene(item.scene, scene))) continue;
        out.push({ term: g.term, scene });
      }
    }
    return out;
  }, [groups]);

  if (flat.length === 0) return null;

  const uniqueTerms = new Set(groups.map((g) => g.term));
  const showTermHeadings = uniqueTerms.size > 1;

  return (
    <section className="mt-4 border-t border-amber-400/25 pt-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">상담·실천 장면</p>
        <div className="flex items-center gap-1.5" role="group" aria-label={`장면 ${flat.length}개`}>
          {flat.map((_, i) => (
            <button
              key={i}
              type="button"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal-400/45 bg-teal-500/25 text-[11px] font-bold tabular-nums text-teal-50 shadow-sm shadow-teal-950/30 transition-colors hover:border-teal-300/55 hover:bg-teal-500/40"
              aria-label={`장면 ${i + 1}로 이동`}
              onClick={() => sceneRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        상담·직장·가정에서 이어질 수 있는 대화 예시입니다. 그대로 읽거나 말을 바꿔 써 보세요.
      </p>
      <ul className="mt-3 space-y-3">
        {flat.map((item, i) => (
          <Fragment key={`${item.term}-${i}-${item.scene.slice(0, 24)}`}>
            {showTermHeadings && (i === 0 || flat[i - 1].term !== item.term) ? (
              <li className="list-none">
                <p className="mb-2 text-xs font-semibold text-violet-200/90">「{item.term}」</p>
              </li>
            ) : null}
            <DialogueSceneCard
              index={i}
              sample={item.scene}
              listRef={(el) => {
                sceneRefs.current[i] = el;
              }}
            />
          </Fragment>
        ))}
      </ul>
    </section>
  );
}
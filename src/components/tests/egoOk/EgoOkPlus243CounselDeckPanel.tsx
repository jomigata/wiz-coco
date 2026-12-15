'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { Pattern243Plus } from '@/lib/egogram243Plus';
import { buildPlus243CounselPage, type CounselPageTopic } from '@/lib/egoOkPlus243CounselPage';
import { Plus243CounselText, Plus243ProfileScaleChips } from '@/components/tests/egoOk/Plus243Display';
import {
  Plus243ChartPatternAlphabetStrip,
  Plus243FocusChart,
} from '@/components/tests/egoOk/Plus243FocusChart';

function DeckSlideCard({
  eyebrow,
  title,
  children,
  variant = 'light',
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  variant?: 'light' | 'dark';
}) {
  const isDark = variant === 'dark';
  return (
    <article
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-2xl shadow-md ring-1 ${
        isDark ? 'bg-emerald-900 text-white ring-emerald-950/40' : 'bg-white text-emerald-950 ring-emerald-200/80'
      }`}
    >
      <div
        className={`shrink-0 border-b px-4 py-3 sm:px-5 ${
          isDark ? 'border-emerald-800 bg-emerald-950/50' : 'border-emerald-100 bg-emerald-600'
        }`}
      >
        <p
          className={`text-[10px] font-bold tracking-[0.22em] ${
            isDark ? 'text-emerald-300/90' : 'text-emerald-100'
          }`}
        >
          {eyebrow}
        </p>
        <h3 className={`mt-1 text-base font-bold leading-snug sm:text-lg ${isDark ? 'text-white' : 'text-white'}`}>
          {title}
        </h3>
      </div>
      <div className={`min-h-0 flex-1 px-4 py-4 sm:px-5 sm:py-5 ${isDark ? 'text-emerald-50' : 'text-emerald-950'}`}>
        {children}
      </div>
    </article>
  );
}

function DeckTopicRow({ topic, index }: { topic: CounselPageTopic; index: number }) {
  return (
    <div className="overflow-hidden rounded-xl bg-emerald-800 text-white shadow-sm ring-1 ring-emerald-950/20">
      <div className="flex gap-3 border-b border-emerald-700/80 bg-emerald-900/60 px-3 py-2.5 sm:px-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-500 text-sm font-black text-emerald-950">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug sm:text-[15px]">
            <Plus243CounselText text={topic.title} />
          </p>
          {topic.label ? (
            <p className="mt-0.5 text-[11px] font-semibold text-emerald-200/95 sm:text-xs">
              <Plus243CounselText text={topic.label} />
            </p>
          ) : null}
        </div>
        {topic.extended ? (
          <span className="shrink-0 self-start rounded-md bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
            심화
          </span>
        ) : null}
      </div>
      <div className="space-y-2.5 px-3 py-3 text-[13px] leading-relaxed text-emerald-50/95 sm:px-4 sm:text-sm">
        <p>
          <span className="font-semibold text-emerald-300">현상</span>{' '}
          <Plus243CounselText text={topic.phenomenon} />
        </p>
        {topic.dynamics ? (
          <p>
            <span className="font-semibold text-teal-200">역동</span>{' '}
            <Plus243CounselText text={topic.dynamics} />
          </p>
        ) : null}
        <p className="rounded-lg bg-emerald-950/35 px-2.5 py-2 ring-1 ring-emerald-700/50">
          <span className="font-semibold text-amber-200">포인트</span>{' '}
          <Plus243CounselText text={topic.counselPoint} />
        </p>
      </div>
    </div>
  );
}

export default function EgoOkPlus243CounselDeckPanel({
  egogram,
  pattern243Plus,
}: {
  egogram: EgoOkScaleScore[];
  pattern243Plus: Pattern243Plus;
}) {
  const page = buildPlus243CounselPage(egogram, pattern243Plus);

  return (
    <div className="mx-auto w-full max-w-6xl rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-3 ring-1 ring-emerald-200/60 sm:p-5">
      <header className="relative overflow-hidden rounded-2xl bg-emerald-900 px-5 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-emerald-500/25 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-12 left-1/4 h-32 w-32 rounded-full bg-teal-400/15 blur-2xl"
        />
        <p className="relative text-[10px] font-bold tracking-[0.28em] text-emerald-300/90 sm:text-[11px]">
          COUNSELOR · 243+ IR DECK
        </p>
        <h2 className="relative mt-2 text-2xl font-black tracking-tight sm:text-3xl">상담사 종합해석</h2>
        <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-emerald-100/95 sm:text-base">
          <Plus243CounselText text={page.summary} />
        </p>
        <div className="relative mt-4 inline-flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
            {page.formLabel}
          </span>
          <span className="rounded-lg bg-emerald-500/25 px-3 py-1 font-mono text-xs font-semibold text-emerald-50">
            {page.patternCode}
          </span>
        </div>
      </header>

      <div className="mt-4 grid gap-4 lg:grid-cols-3 lg:items-stretch">
        <DeckSlideCard eyebrow="01 · PATTERN" title="패턴 요약">
          <div className="flex flex-col items-center gap-2.5">
            <Plus243FocusChart egogram={egogram} focusIds={[]} uniform />
            <Plus243ChartPatternAlphabetStrip egogram={egogram} />
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-emerald-700">패턴 · 5자아 (단계)</p>
              <div className="mt-2">
                <Plus243ProfileScaleChips egogram={egogram} surface="light" />
              </div>
            </div>
            <ul className="space-y-1.5 text-sm leading-relaxed text-emerald-900/90">
              <li>
                <Plus243CounselText text={page.peakLine} />
              </li>
              <li>
                <Plus243CounselText text={page.weakLine} />
              </li>
              <li className="text-emerald-800/80">
                <Plus243CounselText text={page.adjustPrinciple} />
              </li>
            </ul>
          </div>
        </DeckSlideCard>

        <DeckSlideCard eyebrow="02 · TOPICS" title="상담 주제">
          <p className="mb-3 text-xs leading-relaxed text-emerald-800/85">
            검사 수치에서 뽑은 우선 주제입니다. 회기에서 바로 쓸 수 있는 질문·포인트를 담았습니다.
          </p>
          <div className="space-y-3">
            {page.topics.map((topic, index) => (
              <DeckTopicRow key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
            ))}
          </div>
        </DeckSlideCard>

        <DeckSlideCard eyebrow="03 · DYNAMICS" title="역동 · 개입 메모">
          <p className="mb-3 text-xs leading-relaxed text-emerald-800/85">상담사 실무용 짧은 점검 목록입니다.</p>
          <ul className="space-y-2.5">
            {page.dynamicsMemos.map((memo) => (
              <li
                key={memo.title}
                className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-3 ring-1 ring-emerald-100"
              >
                <p className="text-xs font-bold text-emerald-800">{memo.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-emerald-950/90">
                  <Plus243CounselText text={memo.body} />
                </p>
              </li>
            ))}
          </ul>
        </DeckSlideCard>
      </div>
    </div>
  );
}
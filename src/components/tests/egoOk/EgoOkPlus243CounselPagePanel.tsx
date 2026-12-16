'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { Pattern243Plus } from '@/lib/egogram243Plus';
import { buildPlus243CounselPage, type CounselPageTopic } from '@/lib/egoOkPlus243CounselPage';
import { LABEL_PLUS243_PATTERN_EVAL } from '@/lib/egogram243Plus';
import {
  Plus243CounselText,
  Plus243CounselTopicText,
  Plus243ProfileScaleChips,
} from '@/components/tests/egoOk/Plus243Display';
import {
  Plus243ChartPatternAlphabetStrip,
  Plus243FocusChart,
} from '@/components/tests/egoOk/Plus243FocusChart';

function TopicCard({ topic, index }: { topic: CounselPageTopic; index: number }) {
  return (
    <li
      className={`rounded-2xl border px-3 py-3 sm:px-4 sm:py-4 ${
        topic.extended ? 'border-violet-300/25 bg-violet-950/20' : 'border-white/15 bg-slate-950/40'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          <span className="mr-2 tabular-nums text-slate-400">{index + 1}</span>
          <Plus243CounselTopicText variant="title" text={topic.title} />
        </p>
        {topic.extended ? (
          <span className="rounded-full bg-violet-400/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-200">
            심화
          </span>
        ) : null}
      </div>
      {topic.label ? (
        <p className="mt-1.5 text-xs font-medium tracking-wide text-slate-400 sm:text-sm">
          <Plus243CounselTopicText variant="label" text={topic.label} />
        </p>
      ) : null}
      <CounselTopicBody topic={topic} />
    </li>
  );
}

function CounselTopicBody({ topic }: { topic: CounselPageTopic }) {
  return (
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-100 sm:text-[15px]">
      <div>
        <p className="text-[11px] font-semibold tracking-wide text-slate-500">핵심 현상</p>
        <p className="mt-1 text-slate-400">
          <Plus243CounselTopicText variant="body" text={topic.phenomenon} />
        </p>
      </div>
      {topic.dynamics ? (
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-slate-500">원인·역동</p>
          <p className="mt-1 text-slate-400">
            <Plus243CounselTopicText variant="body" text={topic.dynamics} />
          </p>
        </div>
      ) : null}
      <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5">
        <p className="text-[11px] font-semibold tracking-wide text-slate-500">상담 포인트</p>
        <p className="mt-1 text-slate-300">
          <Plus243CounselTopicText variant="body" text={topic.counselPoint} />
        </p>
      </div>
    </div>
  );
}

function HighlightBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2.5">
      <p className="text-[11px] font-semibold tracking-wide text-amber-200/90">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-100">{children}</p>
    </div>
  );
}

export default function EgoOkPlus243CounselPagePanel({
  egogram,
  pattern243Plus,
}: {
  egogram: EgoOkScaleScore[];
  pattern243Plus: Pattern243Plus;
}) {
  const page = buildPlus243CounselPage(egogram, pattern243Plus);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-200/30 bg-gradient-to-br from-amber-400/10 via-slate-950/60 to-indigo-950/50 p-4 ring-1 ring-amber-100/10 sm:p-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-100/80">패턴 요약</p>
        <h3 className="mt-1 text-lg font-semibold text-white sm:text-xl">
          {LABEL_PLUS243_PATTERN_EVAL} · {page.formLabel}
        </h3>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex w-full shrink-0 flex-col items-center gap-2.5 lg:w-auto">
            <Plus243FocusChart egogram={egogram} focusIds={[]} uniform />
            <Plus243ChartPatternAlphabetStrip egogram={egogram} />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold tracking-wide text-slate-400">패턴 · 5자아 (단계)</p>
              <Plus243ProfileScaleChips egogram={egogram} surface="dark" />
            </div>
            <HighlightBox title="한눈에 읽는 해석">
              <Plus243CounselText text={page.summary} />
            </HighlightBox>
            <ul className="space-y-1.5 text-sm text-slate-200">
              <li>
                <Plus243CounselText text={page.peakLine} />
              </li>
              <li>
                <Plus243CounselText text={page.weakLine} />
              </li>
              <li className="text-slate-300">
                <Plus243CounselText text={page.adjustPrinciple} />
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-sky-100 sm:text-base">상담에 꼭 필요한 주제</h4>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          검사 수치에서 뽑은 우선 주제입니다. 「질문」 문장은 회기에서 바로 사용할 수 있습니다.
        </p>
        <ol className="mt-3 space-y-3">
          {page.topics.map((topic, index) => (
            <TopicCard key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
          ))}
        </ol>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-emerald-200 sm:text-base">역동 · 개입 메모</h4>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">상담사 실무용 짧은 점검 목록입니다.</p>
        <ul className="mt-3 space-y-2">
          {page.dynamicsMemos.map((memo) => (
            <li key={memo.title} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
              <p className="text-xs font-semibold text-emerald-200/90">{memo.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">
                <Plus243CounselText text={memo.body} />
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
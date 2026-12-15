'use client';

import { useState, type ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { Pattern243Plus } from '@/lib/egogram243Plus';
import { buildPlus243CounselPage, type CounselPageTopic } from '@/lib/egoOkPlus243CounselPage';
import { Plus243CounselText, Plus243ProfileScaleChips } from '@/components/tests/egoOk/Plus243Display';
import {
  Plus243ChartPatternAlphabetStrip,
  Plus243FocusChart,
} from '@/components/tests/egoOk/Plus243FocusChart';

type CounselSection = 'summary' | 'topics' | 'dynamics';

const SECTIONS: { id: CounselSection; step: string; label: string; hint: string }[] = [
  { id: 'summary', step: '01', label: '패턴 요약', hint: '243+ 종합 · 차트' },
  { id: 'topics', step: '02', label: '상담 주제', hint: '회기 우선 주제' },
  { id: 'dynamics', step: '03', label: '역동 메모', hint: '개입 점검' },
];

function DeckCard({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-[#2D4F44]/12 bg-white px-3.5 py-3 shadow-sm shadow-[#2D4F44]/5 sm:px-4 sm:py-3.5 ${className}`}
    >
      {title ? (
        <p className="text-[11px] font-bold tracking-[0.14em] text-[#2D4F44]/75">{title}</p>
      ) : null}
      <div className={title ? 'mt-2' : undefined}>{children}</div>
    </div>
  );
}

function TopicCard({ topic, index }: { topic: CounselPageTopic; index: number }) {
  return (
    <li className="flex overflow-hidden rounded-xl border border-[#2D4F44]/12 bg-white shadow-sm shadow-[#2D4F44]/5">
      <div
        className={`flex w-[3.25rem] shrink-0 flex-col items-center justify-center px-1 py-3 text-center sm:w-14 ${
          topic.extended ? 'bg-[#3d5f54]' : 'bg-[#2D4F44]'
        }`}
      >
        <span className="text-[9px] font-semibold tracking-widest text-[#A8D0B9]">TOPIC</span>
        <span className="mt-0.5 text-lg font-bold tabular-nums leading-none text-white">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="min-w-0 flex-1 px-3 py-3 sm:px-4 sm:py-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="text-sm font-bold text-[#1e3a32] sm:text-base">
            <Plus243CounselText text={topic.title} onLight />
          </p>
          {topic.extended ? (
            <span className="rounded-full bg-[#A8D0B9]/35 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#2D4F44]">
              심화
            </span>
          ) : null}
        </div>
        {topic.label ? (
          <p className="mt-1 text-xs font-semibold text-[#3d6b5c] sm:text-sm">
            <Plus243CounselText text={topic.label} onLight />
          </p>
        ) : null}
        <CounselTopicBody topic={topic} />
      </div>
    </li>
  );
}

function CounselTopicBody({ topic }: { topic: CounselPageTopic }) {
  return (
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
      <div>
        <p className="text-[11px] font-bold tracking-wide text-[#2D4F44]">핵심 현상</p>
        <p className="mt-1">
          <Plus243CounselText text={topic.phenomenon} onLight />
        </p>
      </div>
      {topic.dynamics ? (
        <div>
          <p className="text-[11px] font-bold tracking-wide text-[#3d6b5c]">원인·역동</p>
          <p className="mt-1">
            <Plus243CounselText text={topic.dynamics} onLight />
          </p>
        </div>
      ) : null}
      <div className="rounded-lg border border-[#A8D0B9] bg-[#e8f3ec] px-3 py-2.5">
        <p className="text-[11px] font-bold tracking-wide text-[#2D4F44]">상담 포인트</p>
        <p className="mt-1 text-[#1e3a32]">
          <Plus243CounselText text={topic.counselPoint} onLight />
        </p>
      </div>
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
  const [section, setSection] = useState<CounselSection>('summary');

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-[#2D4F44]/20 bg-[#f0f5f2] shadow-xl shadow-black/20">
      <header className="bg-[#2D4F44] px-4 pb-3 pt-4 text-white sm:px-6 sm:pb-4 sm:pt-5">
        <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A8D0B9] sm:text-[11px]">
          COUNSELOR · 243+ REPORT
        </p>
        <h3 className="mt-1 text-lg font-bold tracking-tight sm:text-xl">상담사 종합해석</h3>
        <p className="mt-1 text-sm text-[#d4e8dc] sm:text-base">
          {page.formLabel}
          <span className="mx-2 text-[#A8D0B9]/70">·</span>
          <span className="font-mono text-[#A8D0B9]">{page.patternCode}</span>
        </p>
      </header>

      <div className="grid grid-cols-3 gap-1 bg-[#2D4F44] px-2 pb-0 pt-1 sm:gap-1.5 sm:px-3" role="tablist" aria-label="상담 해석 구간">
        {SECTIONS.map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`rounded-t-xl px-2 py-2.5 text-left transition sm:px-3 sm:py-3 ${
                active
                  ? 'bg-[#f0f5f2] text-[#2D4F44] shadow-sm'
                  : 'bg-[#3d6b5c]/90 text-white/90 hover:bg-[#456f62]'
              }`}
            >
              <span
                className={`block text-[10px] font-bold tabular-nums tracking-widest sm:text-[11px] ${
                  active ? 'text-[#5a8f7a]' : 'text-[#A8D0B9]'
                }`}
              >
                {tab.step}
              </span>
              <span className="mt-0.5 block text-xs font-bold leading-tight sm:text-sm">{tab.label}</span>
              <span className={`mt-0.5 hidden text-[10px] sm:block ${active ? 'text-slate-500' : 'text-white/65'}`}>
                {tab.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-[#f0f5f2] p-4 sm:p-6">
        {section === 'summary' ? (
          <div role="tabpanel" className="space-y-4" aria-label="패턴 요약">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="flex w-full shrink-0 flex-col items-center gap-2.5 lg:w-auto">
                <Plus243FocusChart egogram={egogram} focusIds={[]} uniform />
                <Plus243ChartPatternAlphabetStrip egogram={egogram} />
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <DeckCard title="PATTERN · 5자아 (단계)">
                  <Plus243ProfileScaleChips egogram={egogram} surface="light" />
                </DeckCard>
                <DeckCard title="한눈에 읽는 해석">
                  <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    <Plus243CounselText text={page.summary} onLight />
                  </p>
                </DeckCard>
                <ul className="space-y-2 text-sm text-slate-700 sm:text-[15px]">
                  <li className="rounded-lg bg-[#A8D0B9]/25 px-3 py-2">
                    <Plus243CounselText text={page.peakLine} onLight />
                  </li>
                  <li className="rounded-lg bg-[#A8D0B9]/25 px-3 py-2">
                    <Plus243CounselText text={page.weakLine} onLight />
                  </li>
                  <li className="rounded-lg border border-dashed border-[#2D4F44]/20 bg-white/80 px-3 py-2 text-slate-600">
                    <Plus243CounselText text={page.adjustPrinciple} onLight />
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {section === 'topics' ? (
          <div role="tabpanel" className="space-y-3" aria-label="상담 주제">
            <DeckCard>
              <p className="text-sm leading-relaxed text-slate-600">
                검사 수치에서 뽑은 우선 주제입니다. 「질문」 문장은 회기에서 바로 사용할 수 있습니다.
              </p>
            </DeckCard>
            <ol className="space-y-3">
              {page.topics.map((topic, index) => (
                <TopicCard key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
              ))}
            </ol>
          </div>
        ) : null}

        {section === 'dynamics' ? (
          <div role="tabpanel" className="space-y-3" aria-label="역동 메모">
            <DeckCard>
              <p className="text-sm text-slate-600">상담사 실무용 짧은 점검 목록입니다.</p>
            </DeckCard>
            <ul className="space-y-2.5">
              {page.dynamicsMemos.map((memo, index) => (
                <li
                  key={memo.title}
                  className="flex gap-3 rounded-xl border border-[#2D4F44]/10 bg-white px-3 py-3 shadow-sm sm:px-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2D4F44] text-xs font-bold text-white">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D4F44]">{memo.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      <Plus243CounselText text={memo.body} onLight />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
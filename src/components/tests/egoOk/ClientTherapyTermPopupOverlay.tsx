'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { EgoOkClientTherapyStepTimeline } from '@/components/tests/egoOk/EgoOkClientTherapyStepTimeline';
import type { ClientTherapyTermPopupContent } from '@/lib/egoOkClientTherapyTermPopups';

function parseSampleCase(raw: string): { contextLabel?: string; steps: string[] } {
  const t = raw.trim().replace(/^예\)\s*/, '');
  const contextMatch = t.match(/^【([^】]+)】(.*)$/s);
  const body = contextMatch ? contextMatch[2].trim() : t;
  const contextLabel = contextMatch?.[1];
  const parts = body.split(/\s*→\s*/).map((p) => p.trim()).filter(Boolean);
  return { contextLabel, steps: parts.length > 0 ? parts : [body] };
}

function SampleCaseCard({
  index,
  sample,
  listRef,
}: {
  index: number;
  sample: string;
  listRef?: (el: HTMLLIElement | null) => void;
}) {
  const { contextLabel, steps } = parseSampleCase(sample);

  return (
    <li ref={listRef} id={`client-therapy-sample-${index + 1}`} className="list-none scroll-mt-4">
      <article className="rounded-xl border border-white/10 bg-slate-800/40 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-xs font-bold tracking-wide text-teal-200/95">
            사례 {index + 1}
            {contextLabel ? (
              <span className="ml-1.5 font-semibold text-slate-300">· {contextLabel}</span>
            ) : null}
          </p>
          <span className="rounded-full border border-teal-400/25 bg-teal-950/40 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-teal-200/90">
            {steps.length}단계
          </span>
        </div>
        <div className="mt-2 border-t border-white/5 pt-1">
          <EgoOkClientTherapyStepTimeline
            items={steps.map((step, stepIdx) => ({
              key: `${index}-${stepIdx}-${step.slice(0, 32)}`,
              content: <span className="[word-break:keep-all]">{step}</span>,
            }))}
          />
        </div>
      </article>
    </li>
  );
}

export function ClientTherapyTermPopupOverlay({
  content,
  onClose,
}: {
  content: ClientTherapyTermPopupContent;
  onClose: () => void;
}) {
  const sampleCaseRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-[3px]"
        aria-label="팝업 닫기"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        aria-labelledby="client-therapy-term-popup-title"
        className="relative max-h-[min(88vh,720px)] w-full max-w-xl overflow-y-auto rounded-2xl border border-teal-400/25 bg-gradient-to-b from-slate-900 to-slate-950 p-5 pt-4 shadow-2xl shadow-black/50 ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/80">진행 방법</p>
          <button
            type="button"
            className="shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-medium text-slate-200 hover:border-white/30 hover:bg-white/10"
            aria-label="닫기"
            onClick={onClose}
          >
            닫기
          </button>
        </div>
        <h4
          id="client-therapy-term-popup-title"
          className="text-lg font-semibold leading-snug text-white"
        >
          「{content.term}」
        </h4>

        <section className="mt-4 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">간단 설명</p>
          <p className="mt-2 text-sm leading-[1.65] text-slate-300">{content.purpose}</p>
        </section>

        <section className="mt-5 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">단계별 진행</p>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-slate-300">
              총 {content.steps.length}단계
            </span>
          </div>
          <EgoOkClientTherapyStepTimeline
            items={content.steps.map((step) => ({
              key: step.slice(0, 56),
              content: <span className="[word-break:keep-all]">{step}</span>,
            }))}
          />
        </section>

        {content.sampleCases.length > 0 ? (
          <section className="mt-5 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">다양한 사례</p>
              <div
                className="flex items-center gap-1.5"
                role="group"
                aria-label={`사례 ${content.sampleCases.length}개`}
              >
                {content.sampleCases.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal-400/45 bg-teal-500/25 text-[11px] font-bold tabular-nums text-teal-50 shadow-sm shadow-teal-950/30 transition-colors hover:border-teal-300/55 hover:bg-teal-500/40"
                    aria-label={`사례 ${i + 1}로 이동`}
                    onClick={() =>
                      sampleCaseRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                    }
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-3 space-y-3">
              {content.sampleCases.map((sample, i) => (
                <SampleCaseCard
                  key={`${i}-${sample.slice(0, 48)}`}
                  index={i}
                  sample={sample}
                  listRef={(el) => {
                    sampleCaseRefs.current[i] = el;
                  }}
                />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
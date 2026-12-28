'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { ClientTherapyTermPopupContent } from '@/lib/egoOkClientTherapyTermPopups';

function parseSampleCase(raw: string): { contextLabel?: string; steps: string[] } {
  const t = raw.trim().replace(/^예\)\s*/, '');
  const contextMatch = t.match(/^【([^】]+)】(.*)$/s);
  const body = contextMatch ? contextMatch[2].trim() : t;
  const contextLabel = contextMatch?.[1];
  const parts = body.split(/\s*→\s*/).map((p) => p.trim()).filter(Boolean);
  return { contextLabel, steps: parts.length > 0 ? parts : [body] };
}

function SampleCaseCard({ index, sample }: { index: number; sample: string }) {
  const { contextLabel, steps } = parseSampleCase(sample);

  return (
    <li className="list-none">
      <article className="rounded-xl border border-white/10 bg-slate-800/40 p-3.5 sm:p-4">
        <p className="text-xs font-bold tracking-wide text-teal-200/95">
          사례 {index + 1}
          {contextLabel ? (
            <span className="ml-1.5 font-semibold text-slate-300">· {contextLabel}</span>
          ) : null}
        </p>
        {steps.length > 1 ? (
          <ol className="mt-2.5 list-none space-y-2 border-t border-white/5 pt-2.5">
            {steps.map((step, stepIdx) => (
              <li key={`${index}-${stepIdx}-${step.slice(0, 32)}`} className="flex gap-2.5 text-sm leading-relaxed text-slate-200">
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-[11px] font-bold tabular-nums text-teal-200"
                  aria-hidden
                >
                  {stepIdx + 1}
                </span>
                <span className="min-w-0 [word-break:keep-all]">{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-slate-200 [word-break:keep-all]">{steps[0]}</p>
        )}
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
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">단계별 진행</p>
          <ol className="mt-2.5 list-decimal space-y-2.5 pl-5 text-sm leading-[1.65] text-slate-200">
            {content.steps.map((step) => (
              <li key={step.slice(0, 56)} className="pl-0.5 [word-break:keep-all]">
                {step}
              </li>
            ))}
          </ol>
        </section>

        {content.sampleCases.length > 0 ? (
          <section className="mt-5 border-t border-white/10 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/75">다양한 사례</p>
            <ul className="mt-3 space-y-3">
              {content.sampleCases.map((sample, i) => (
                <SampleCaseCard key={`${i}-${sample.slice(0, 48)}`} index={i} sample={sample} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
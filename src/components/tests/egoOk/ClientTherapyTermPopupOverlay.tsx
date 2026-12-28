'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { ClientTherapyTermPopupContent } from '@/lib/egoOkClientTherapyTermPopups';

function formatSampleCaseLine(sample: string): string {
  const t = sample.trim();
  return t.startsWith('예)') ? t : `예) ${t}`;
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
        className="relative max-h-[min(88vh,720px)] w-full max-w-xl cursor-pointer overflow-y-auto rounded-2xl border border-teal-400/25 bg-gradient-to-b from-slate-900 to-slate-950 p-5 pt-4 shadow-2xl shadow-black/50 ring-1 ring-white/10"
        onClick={onClose}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-300/80">진행 방법</p>
          <button
            type="button"
            className="shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-medium text-slate-200 hover:border-white/30 hover:bg-white/10"
            aria-label="닫기"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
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
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-teal-300/75">간단 설명</p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{content.purpose}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-teal-300/75">단계별 진행</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-200">
          {content.steps.map((step) => (
            <li key={step.slice(0, 56)}>{step}</li>
          ))}
        </ol>
        {content.sampleCases.length > 0 ? (
          <>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-teal-300/75">다양한 사례</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              문장에 나오는 <span className="text-slate-400">0~10</span>은 실천 전·후를 스스로 매기는 점수입니다.{' '}
              <span className="text-slate-400">0</span>=매우 불편·긴장, <span className="text-slate-400">10</span>
              =매우 편안·여유.
            </p>
            <ul className="mt-2 space-y-3">
              {content.sampleCases.map((sample, i) => (
                <li
                  key={`${i}-${sample.slice(0, 48)}`}
                  className="flex gap-2 text-sm leading-relaxed text-slate-300 before:mt-2 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-teal-400/70 before:content-['']"
                >
                  <span>{formatSampleCaseLine(sample)}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
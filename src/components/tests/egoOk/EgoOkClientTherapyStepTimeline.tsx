'use client';

import { type ReactNode } from 'react';

export type ClientTherapyStepTimelineItem = {
  key: string;
  content: ReactNode;
};

/**
 * 자율치료 진행 단계 — 번호 사이 연결선 + 마지막 단계 강조(「마무리」).
 */
export function EgoOkClientTherapyStepTimeline({
  items,
  showFinishLabel = true,
  finishLabel = '마무리',
}: {
  items: ClientTherapyStepTimelineItem[];
  showFinishLabel?: boolean;
  finishLabel?: string;
}) {
  const total = items.length;
  if (total === 0) return null;

  return (
    <ol className="mt-2 list-none" aria-label={`총 ${total}단계`}>
      {items.map((item, index) => {
        const stepNum = index + 1;
        const isLast = index === total - 1;
        const isFinishStep = isLast && total > 1;

        return (
          <li
            key={item.key}
            className={`relative flex gap-3 ${isLast ? 'pt-0' : 'pb-4'}`}
          >
            {!isLast ? (
              <span
                className="absolute left-[13px] top-8 bottom-0 w-0.5 rounded-full bg-gradient-to-b from-teal-400/55 to-teal-400/20"
                aria-hidden
              />
            ) : null}

            <div className="flex w-7 shrink-0 flex-col items-center gap-1">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                  isFinishStep
                    ? 'bg-teal-500/35 text-teal-50 ring-2 ring-teal-400/55 ring-offset-1 ring-offset-slate-900'
                    : 'bg-slate-700/80 text-teal-100 ring-1 ring-white/15'
                }`}
              >
                {stepNum}
              </span>
              {isFinishStep && showFinishLabel ? (
                <span className="text-[9px] font-bold leading-none tracking-tight text-teal-300/95">
                  {finishLabel}
                </span>
              ) : null}
            </div>

            <div
              className={`min-w-0 flex-1 rounded-lg px-2.5 py-2 text-sm leading-relaxed ${
                isFinishStep
                  ? 'border border-teal-400/30 bg-teal-950/30 text-slate-100 shadow-sm shadow-teal-950/40'
                  : 'border border-white/8 bg-slate-900/35 text-slate-200'
              }`}
            >
              {item.content}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
'use client';

import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { LifePositionExplanationText } from '@/components/tests/egoOk/LifePositionPoleLabelText';

export function CounselFlowTopicLine({
  text,
  variant,
}: {
  text: string;
  variant?: 'default' | 'validity' | 'life' | 'scale';
}) {
  const size =
    variant === 'default'
      ? 'text-base font-semibold leading-snug text-slate-100 sm:text-lg'
      : 'text-base font-semibold leading-snug sm:text-lg';
  const inner =
    variant === 'life' ? (
      <LifePositionExplanationText text={text} />
    ) : (
      <Plus243KeyText text={text} />
    );
  return <p className={size}>{inner}</p>;
}

export function CounselFlowPromptBlock({
  prompts,
  onActivate,
  lifeTone = false,
}: {
  prompts: string[];
  onActivate?: () => void;
  lifeTone?: boolean;
}) {
  const shell = onActivate
    ? 'cursor-pointer rounded-lg border border-transparent px-1 py-0.5 transition hover:border-violet-400/25 hover:bg-white/[0.03]'
    : '';

  return (
    <ul
      className={`mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300 sm:text-[15px] ${shell}`}
      role={onActivate ? 'button' : undefined}
      tabIndex={onActivate ? 0 : undefined}
      onClick={onActivate}
      onKeyDown={
        onActivate
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onActivate();
              }
            }
          : undefined
      }
    >
      {prompts.map((p) => (
        <li key={p.slice(0, 48)} className="marker:text-violet-400/80">
          {lifeTone ? <LifePositionExplanationText text={p} /> : <Plus243KeyText text={p} />}
        </li>
      ))}
    </ul>
  );
}
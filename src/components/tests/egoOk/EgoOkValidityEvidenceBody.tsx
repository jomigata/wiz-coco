'use client';

import type { ValidityEvidencePart, ValidityEvidenceTone } from '@/lib/egoOkValidityDisplay';

function partClass(tone?: ValidityEvidenceTone): string {
  if (tone === 'metric') return 'font-semibold tabular-nums text-sky-200';
  if (tone === 'ok') return 'font-semibold text-emerald-300';
  if (tone === 'warn') return 'font-semibold text-amber-300';
  if (tone === 'bad') return 'font-semibold text-rose-300';
  if (tone === 'accent') return 'font-semibold text-orange-300';
  return 'text-slate-200';
}

export function EgoOkValidityEvidenceParts({ parts }: { parts: ValidityEvidencePart[] }) {
  return (
    <>
      {parts.map((part, index) => (
        <span key={`${index}-${part.text.slice(0, 12)}`} className={partClass(part.tone)}>
          {part.text}
        </span>
      ))}
    </>
  );
}
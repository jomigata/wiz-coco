'use client';

import type { EgoOkMbtiEstimate, MbtiAxisStrength } from '@/lib/egoOkMbtiEstimate';
import { PLUS243_CODE_LETTER_GAP_CLASS } from '@/components/tests/egoOk/Plus243Display';

/** 243+ 단계별 3색 팔레트(#fb923c · #34d399 · #7dd3fc)와 동일한 시각 체계 */
function strengthLetterColor(strength: MbtiAxisStrength, theme: 'dark' | 'light'): string {
  if (theme === 'dark') {
    if (strength === 'clear') return '#fb923c';
    if (strength === 'moderate') return '#34d399';
    return '#7dd3fc';
  }
  if (strength === 'clear') return '#ea580c';
  if (strength === 'moderate') return '#047857';
  return '#0369a1';
}

/** 괄호 표기 — Pattern243PlusLead 의 `(243패턴 : ACBBA)` 와 동일 형식 */
export function formatMbtiEstimateCaption(estimate: EgoOkMbtiEstimate): string {
  return `(MBTI : ${estimate.compactScoreCaption})`;
}

export function EgoOkMbtiEstimateLead({
  estimate,
  theme = 'dark',
  letterClassName,
  plainClassName,
}: {
  estimate: EgoOkMbtiEstimate;
  theme?: 'dark' | 'light';
  letterClassName?: string;
  plainClassName?: string;
}) {
  const letter =
    letterClassName ??
    (theme === 'dark' ? 'text-3xl font-black sm:text-4xl' : 'text-xl font-extrabold text-violet-900');
  const plain =
    plainClassName ??
    (theme === 'dark'
      ? 'text-xs font-mono font-semibold tracking-wide text-slate-500'
      : 'text-[11px] font-mono font-semibold tracking-wide text-slate-500');

  const tooltip = [
    `99문항 Ego-OK 가중 추정 MBTI: ${estimate.type}`,
    ...estimate.axes.map(
      (a) => `${a.leftLetter} ${a.leftPercent}% / ${a.rightLetter} ${a.rightPercent}%`,
    ),
    estimate.source === 'items99'
      ? '(산출: 99문항 개별 가중식)'
      : '(산출: 14개 세부 척도 가중식)',
  ].join(' · ');

  return (
    <span
      className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
      title={tooltip}
      data-ego-ok-mbti-type={estimate.type}
      data-ego-ok-mbti-source={estimate.source}
    >
      <span
        className={`inline-flex flex-nowrap items-baseline ${PLUS243_CODE_LETTER_GAP_CLASS} tracking-tight`}
        aria-label={`MBTI 추정 유형 ${estimate.type}`}
      >
        {estimate.axes.map((axis) => (
          <span
            key={axis.axis}
            className={`${letter} leading-none`}
            style={{ color: strengthLetterColor(axis.strength, theme) }}
            title={`${axis.leftLetter} ${axis.leftPercent}% · ${axis.rightLetter} ${axis.rightPercent}%`}
          >
            {axis.dominant}
          </span>
        ))}
      </span>
      <span className={plain}>{formatMbtiEstimateCaption(estimate)}</span>
    </span>
  );
}

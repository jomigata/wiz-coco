'use client';

import {
  INNER_MIND_GAP_SIGN_CLASS,
  splitInnerMindGapPct,
} from '@/lib/egoOkInnerMind';

type InnerMindGapPctTone = keyof typeof INNER_MIND_GAP_SIGN_CLASS.plus;

const GAP_SIGN_GLYPH_CLASS = 'inline-block text-[15px] font-black leading-none';

/** 차트·목록 — 적용% 부호는 주황(+)/파랑(−), 숫자는 `valueClassName` */
export function InnerMindGapPctLabel({
  okMinusEgo,
  gapPct,
  tone = 'onLight',
  valueClassName = 'text-xs font-bold tabular-nums',
  className = 'inline-flex items-baseline justify-end gap-px',
}: {
  okMinusEgo: number;
  gapPct: number;
  tone?: InnerMindGapPctTone;
  valueClassName?: string;
  className?: string;
}) {
  const { sign, gapPct: pct } = splitInnerMindGapPct(okMinusEgo, gapPct);
  return (
    <span className={className}>
      {sign === '+' ? (
        <span className={`${GAP_SIGN_GLYPH_CLASS} ${INNER_MIND_GAP_SIGN_CLASS.plus[tone]}`} aria-hidden>
          +
        </span>
      ) : null}
      {sign === '−' ? (
        <span className={`${GAP_SIGN_GLYPH_CLASS} ${INNER_MIND_GAP_SIGN_CLASS.minus[tone]}`} aria-hidden>
          −
        </span>
      ) : null}
      <span className={valueClassName}>{pct}%</span>
    </span>
  );
}

/** 해석 기준 설명 — 문장 안의 + / − 만 강조 색·크기 */
export function InnerMindSignHighlightProse({
  text,
  className = '',
  tone = 'onDark',
}: {
  text: string;
  className?: string;
  tone?: InnerMindGapPctTone;
}) {
  const parts = text.split(/(\+|−)/g);
  const plusClass = `${GAP_SIGN_GLYPH_CLASS} ${INNER_MIND_GAP_SIGN_CLASS.plus[tone]}`;
  const minusClass = `${GAP_SIGN_GLYPH_CLASS} ${INNER_MIND_GAP_SIGN_CLASS.minus[tone]}`;
  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part === '+') {
          return (
            <span key={`${index}-plus`} className={plusClass}>
              +
            </span>
          );
        }
        if (part === '−') {
          return (
            <span key={`${index}-minus`} className={minusClass}>
              −
            </span>
          );
        }
        return <span key={`${index}-t`}>{part}</span>;
      })}
    </span>
  );
}
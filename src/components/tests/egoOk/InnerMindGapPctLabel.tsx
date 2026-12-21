'use client';

import {
  INNER_MIND_GAP_SIGN_CLASS,
  splitInnerMindGapPct,
} from '@/lib/egoOkInnerMind';

type InnerMindGapPctTone = keyof typeof INNER_MIND_GAP_SIGN_CLASS.plus;

const GAP_SIGN_GLYPH_CLASS = 'text-[15px] font-black leading-none';
const GAP_SIGN_SLOT_CLASS = 'inline-flex w-[1.05em] shrink-0 items-center justify-center';

/** 차트·목록 — 차이% 부호는 주황(+)/파랑(−), 숫자는 `valueClassName` */
export function InnerMindGapPctLabel({
  okMinusEgo,
  gapPct,
  tone = 'onLight',
  valueClassName = 'text-xs font-bold tabular-nums',
  signGlyphClassName = GAP_SIGN_GLYPH_CLASS,
  className = 'inline-grid w-full grid-cols-[1.05em_minmax(2.1rem,auto)] items-center justify-end gap-x-0.5',
}: {
  okMinusEgo: number;
  gapPct: number;
  tone?: InnerMindGapPctTone;
  valueClassName?: string;
  signGlyphClassName?: string;
  className?: string;
}) {
  const { sign, gapPct: pct } = splitInnerMindGapPct(okMinusEgo, gapPct);
  const glyph = `${signGlyphClassName} ${GAP_SIGN_SLOT_CLASS}`;
  return (
    <span className={className}>
      <span className={glyph} aria-hidden>
        {sign === '+' ? (
          <span className={INNER_MIND_GAP_SIGN_CLASS.plus[tone]}>+</span>
        ) : sign === '−' ? (
          <span className={INNER_MIND_GAP_SIGN_CLASS.minus[tone]}>−</span>
        ) : (
          <span className="invisible">+</span>
        )}
      </span>
      <span className={`text-right ${valueClassName}`}>{pct}%</span>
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
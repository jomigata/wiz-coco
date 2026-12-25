'use client';

import {
  INNER_MIND_GAP_SIGN_CLASS,
  splitInnerMindGapPct,
} from '@/lib/egoOkInnerMind';

type InnerMindGapPctTone = keyof typeof INNER_MIND_GAP_SIGN_CLASS.plus;

const GAP_SIGN_GLYPH_CLASS = 'text-[15px] font-black leading-none';
const GAP_SIGN_SLOT_CLASS = 'inline-flex w-[1.05em] shrink-0 items-center justify-center';

/** 부호 열(상하 정렬 우선) + 공백 + % — 그래프 우측 정렬 */
const GAP_SIGN_ATTACHED_LAYOUT =
  'inline-grid w-full grid-cols-[1ch_auto] items-center justify-end gap-x-2';

/** 차트·목록 — 차이% 부호는 주황(+)/파랑(−), 숫자는 `valueClassName` */
export function InnerMindGapPctLabel({
  okMinusEgo,
  gapPct,
  tone = 'onLight',
  valueClassName = 'text-xs font-bold tabular-nums',
  signGlyphClassName = GAP_SIGN_GLYPH_CLASS,
  attachSignToValue = false,
  signFollowsValueColor = false,
  className,
}: {
  okMinusEgo: number;
  gapPct: number;
  tone?: InnerMindGapPctTone;
  valueClassName?: string;
  signGlyphClassName?: string;
  /** 그래프 등 — 부호를 % 숫자에 바로 붙임 */
  attachSignToValue?: boolean;
  /** 막대색과 동일 — 부호에 기본 주황/파랑 대신 `signGlyphClassName` 색 사용 */
  signFollowsValueColor?: boolean;
  className?: string;
}) {
  const { sign, gapPct: pct } = splitInnerMindGapPct(okMinusEgo, gapPct);
  const layoutClass =
    className ??
    (attachSignToValue
      ? GAP_SIGN_ATTACHED_LAYOUT
      : 'inline-grid w-full grid-cols-[1.05em_minmax(2.1rem,auto)] items-center justify-end gap-x-0.5');

  if (attachSignToValue) {
    const glyph = `${signGlyphClassName} inline-flex items-center justify-end leading-none`;
    const signTone = signFollowsValueColor
      ? ''
      : sign === '+'
        ? INNER_MIND_GAP_SIGN_CLASS.plus[tone]
        : sign === '−'
          ? INNER_MIND_GAP_SIGN_CLASS.minus[tone]
          : 'invisible';
    const signChar = sign === '−' ? '−' : '+';
    return (
      <span className={layoutClass}>
        <span className={`${glyph} ${signTone}`} aria-hidden>
          {signChar}
        </span>
        <span className={`leading-none ${valueClassName}`}>{pct}%</span>
      </span>
    );
  }

  const glyph = `${signGlyphClassName} ${GAP_SIGN_SLOT_CLASS}`;
  return (
    <span className={layoutClass}>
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
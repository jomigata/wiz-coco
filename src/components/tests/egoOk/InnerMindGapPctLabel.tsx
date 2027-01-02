'use client';

import type { ReactNode } from 'react';
import {
  INNER_MIND_GAP_SIGN_CLASS,
  innerMindGapValueTextClass,
  splitInnerMindGapPct,
} from '@/lib/egoOkInnerMind';

type InnerMindGapPctTone = keyof typeof INNER_MIND_GAP_SIGN_CLASS.plus;

const GAP_SIGN_GLYPH_CLASS = 'text-[15px] font-black leading-none';
const GAP_SIGN_SLOT_CLASS = 'inline-flex w-[1.05em] shrink-0 items-center justify-center';

/** + / − 와 % — 한 칸 공백만 */
const GAP_SIGN_ATTACHED_LAYOUT = 'inline-flex items-baseline';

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
        </span>{' '}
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

/** 차이%·구간 라벨 사이 — 보이는 공백 3칸·콜론·공백 3칸 (일반 공백은 HTML에서 한 칸으로 붕괴) */
export const EGO_OK_GAP_BAND_COLON_SEPARATOR = '\u00A0\u00A0\u00A0:\u00A0\u00A0\u00A0';

export function EgoOkGapBandColonSeparator({ className = 'text-slate-300' }: { className?: string }) {
  return (
    <span className={className} aria-hidden>
      {EGO_OK_GAP_BAND_COLON_SEPARATOR}
    </span>
  );
}

/** 목록·인쇄 — `차이 (+ 37%)` 괄호·공백 규칙 통일 */
export function InnerMindGapDifferenceParen({
  okMinusEgo,
  gapPct,
  tone = 'onDark',
  valueClassName,
  labelClassName = 'text-slate-300',
  trailing,
}: {
  okMinusEgo: number;
  gapPct: number;
  tone?: InnerMindGapPctTone;
  valueClassName?: string;
  labelClassName?: string;
  /** 닫는 괄호 뒤 공백 3칸 다음 (구간 라벨·버튼 등) */
  trailing?: ReactNode;
}) {
  const valueCls =
    valueClassName ??
    `font-semibold tabular-nums ${innerMindGapValueTextClass(okMinusEgo, tone)}`;
  return (
    <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
      <span className={labelClassName}>차이</span>
      <span className={labelClassName}> (</span>
      <InnerMindGapPctLabel
        okMinusEgo={okMinusEgo}
        gapPct={gapPct}
        tone={tone}
        attachSignToValue
        valueClassName={valueCls}
      />
      <span className={labelClassName}>)</span>
      {trailing ? (
        <span className="inline-flex min-w-0 shrink-0 items-baseline">{trailing}</span>
      ) : null}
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
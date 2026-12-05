'use client';

import type { CSSProperties } from 'react';
import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_STROKE_PX,
  PLUS243_EXPONENT_ZERO_COLOR,
  PLUS243_PATTERN_EXPONENT_RAISE_EM,
  PLUS243_PATTERN_LEADING_PAD_EM,
  PLUS243_PATTERN_LETTER_SPACING_EM,
  plus243StageDigitColor,
  plus243StageExponentGlyph,
  type Pattern243Plus,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';

function exponentHeavyStyle(color: string, strokePx = PLUS243_EXPONENT_STROKE_PX): CSSProperties {
  return {
    color,
    fontWeight: 900,
    WebkitTextStroke: `${strokePx}px currentColor`,
    paintOrder: 'stroke fill',
  };
}

/** 1·4·7 → 굵은 − / 2·5·8 → ○ / 3·6·9 → 굵은 + */
export function Plus243StageExponentMark({
  stage,
  className,
}: {
  stage: Plus243Stage;
  className?: string;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const markClass = `inline-block leading-none ${className ?? ''}`;
  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * 2;

  if (kind === 'circle') {
    return (
      <span className={markClass} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: '0.5em',
            height: '0.5em',
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
          }}
        />
      </span>
    );
  }

  if (kind === 'minus') {
    return (
      <span className={`${markClass} text-[0.78em] font-black`} style={exponentHeavyStyle(color)}>
        −
      </span>
    );
  }

  return (
    <span className={`${markClass} text-[0.74em] font-black`} style={exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR)}>
      +
    </span>
  );
}

/** 알파벳(A/B/C) + 간격 좌측 지수(− / ○ / +) */
export function Plus243LetterStageGlyph({
  tier,
  className,
  letterClassName,
  spacingEm = PLUS243_PATTERN_LETTER_SPACING_EM,
  isLast = false,
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
  spacingEm?: number;
  isLast?: boolean;
}) {
  const letter = tier.letter;
  const stage = tier.stage;
  return (
    <span
      className={`relative inline-block align-baseline font-mono ${className ?? ''}`}
      style={{ marginRight: isLast ? 0 : `${spacingEm}em` }}
    >
      <span
        className="pointer-events-none absolute leading-none"
        style={{
          right: 'calc(100% + 0.03em)',
          top: `-${PLUS243_PATTERN_EXPONENT_RAISE_EM}em`,
        }}
      >
        <Plus243StageExponentMark stage={stage} />
      </span>
      <span className={`inline-block w-[1ch] text-center text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>
        {letter}
      </span>
    </span>
  );
}

export function Plus243ScaleEntryGlyph({
  entry,
  className,
  letterClassName,
  spacingEm,
  isLast,
}: {
  entry: Plus243ScaleEntry;
  className?: string;
  letterClassName?: string;
  spacingEm?: number;
  isLast?: boolean;
}) {
  return (
    <Plus243LetterStageGlyph
      tier={entry.tier}
      className={className}
      letterClassName={letterClassName}
      spacingEm={spacingEm}
      isLast={isLast}
    />
  );
}

/** CP→NP→A→FC→AC 연속 243+ 유형 (243 패턴과 동일 letter-spacing) */
export function Pattern243PlusCode({
  plus,
  className,
  letterClassName,
  spacingEm = PLUS243_PATTERN_LETTER_SPACING_EM,
}: {
  plus: Pattern243Plus;
  className?: string;
  letterClassName?: string;
  spacingEm?: number;
}) {
  const order = EGO_SCALE_PATTERN_ORDER;
  return (
    <span
      className={`inline-flex flex-wrap items-baseline ${className ?? ''}`}
      style={{ paddingLeft: `${PLUS243_PATTERN_LEADING_PAD_EM}em` }}
    >
      {order.map((id, index) => (
        <Plus243ScaleEntryGlyph
          key={id}
          entry={plus.byScale[id]}
          letterClassName={letterClassName}
          spacingEm={spacingEm}
          isLast={index === order.length - 1}
        />
      ))}
    </span>
  );
}

/** 접두 텍스트 + 243+ 코드 (예: 「243+ A9B5…」) */
export function Pattern243PlusInline({
  plus,
  prefix = '243+',
  className,
}: {
  plus: Pattern243Plus;
  prefix?: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-1 ${className ?? ''}`}>
      {prefix ? <span className="text-xs font-semibold text-slate-600">{prefix}</span> : null}
      <Pattern243PlusCode plus={plus} />
    </span>
  );
}

/** 레거시: 글자 + 지수 표기 */
export function Plus243TierToken({ tier, className }: { tier: Plus243Tier; className?: string }) {
  return <Plus243LetterStageGlyph tier={tier} className={className} />;
}
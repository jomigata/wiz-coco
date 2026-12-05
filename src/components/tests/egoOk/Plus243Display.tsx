'use client';

import type { CSSProperties } from 'react';
import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_CIRCLE_BORDER_PX,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_STROKE_PX,
  PLUS243_EXPONENT_ZERO_COLOR,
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

/** 1·4·7 → − / 2·5·8 → ○ / 3·6·9 → + */
export function Plus243StageExponentMark({
  stage,
  className,
  variant = 'compact',
}: {
  stage: Plus243Stage;
  className?: string;
  /** compact: 글자 상단 · inline: 9단계 열 등 단독 */
  variant?: 'compact' | 'inline';
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const rootClass = `inline-flex items-center justify-center leading-none ${className ?? ''}`;
  const glyphEm = variant === 'inline' ? 0.46 : 0.38;
  const circleEm = variant === 'inline' ? 0.38 : 0.3;

  if (kind === 'circle') {
    return (
      <span className={rootClass} aria-hidden>
        <span
          className="block rounded-full border-solid border-current"
          style={{
            width: `${circleEm}em`,
            height: `${circleEm}em`,
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: PLUS243_EXPONENT_CIRCLE_BORDER_PX,
          }}
        />
      </span>
    );
  }

  if (kind === 'minus') {
    return (
      <span
        className={`${rootClass} font-black`}
        style={{
          fontSize: `${glyphEm}em`,
          ...exponentHeavyStyle(color),
        }}
      >
        −
      </span>
    );
  }

  return (
    <span
      className={`${rootClass} font-black`}
      style={{
        fontSize: `${glyphEm}em`,
        ...exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR),
      }}
    >
      +
    </span>
  );
}

/** 알파벳 상단 중앙에 지수(− / ○ / +) */
export function Plus243LetterStageGlyph({
  tier,
  className,
  letterClassName,
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
}) {
  const letter = tier.letter;
  const stage = tier.stage;
  return (
    <span className={`inline-block font-mono leading-none ${className ?? ''}`}>
      <span className="relative inline-block min-w-[0.65em] pt-[0.3em] text-center">
        <span className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 translate-y-[0.04em] leading-none">
          <Plus243StageExponentMark stage={stage} variant="compact" />
        </span>
        <span className={`block text-sm font-semibold leading-none text-slate-700 ${letterClassName ?? ''}`}>
          {letter}
        </span>
      </span>
    </span>
  );
}

export function Plus243ScaleEntryGlyph({
  entry,
  className,
  letterClassName,
}: {
  entry: Plus243ScaleEntry;
  className?: string;
  letterClassName?: string;
}) {
  return (
    <Plus243LetterStageGlyph tier={entry.tier} className={className} letterClassName={letterClassName} />
  );
}

/** CP→NP→A→FC→AC 연속 243+ 유형 */
export function Pattern243PlusCode({
  plus,
  className,
  gapClassName = 'gap-0.5',
  letterClassName,
}: {
  plus: Pattern243Plus;
  className?: string;
  gapClassName?: string;
  letterClassName?: string;
}) {
  return (
    <span className={`inline-flex flex-wrap items-baseline ${gapClassName} ${className ?? ''}`}>
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <Plus243ScaleEntryGlyph key={id} entry={plus.byScale[id]} letterClassName={letterClassName} />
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
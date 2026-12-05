'use client';

import type { CSSProperties } from 'react';
import {
  EGO_SCALE_PATTERN_ORDER,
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

const ATTACHED_EXPONENT_LEFT = '0.62em';
const ATTACHED_EXPONENT_TOP = '-0.18em';
const ATTACHED_FONT_EM = 0.36;
const ATTACHED_STROKE_PX = PLUS243_EXPONENT_STROKE_PX * 0.42;
const ATTACHED_CIRCLE_EM = 0.28;
const ATTACHED_CIRCLE_BORDER_PX = 1.15;

function exponentHeavyStyle(color: string, strokePx = PLUS243_EXPONENT_STROKE_PX): CSSProperties {
  return {
    color,
    fontWeight: 900,
    WebkitTextStroke: `${strokePx}px currentColor`,
    paintOrder: 'stroke fill',
  };
}

const attachedWrapStyle: CSSProperties = {
  position: 'absolute',
  left: ATTACHED_EXPONENT_LEFT,
  top: ATTACHED_EXPONENT_TOP,
  lineHeight: 1,
  pointerEvents: 'none',
};

/** 1·4·7 → − / 2·5·8 → ○ / 3·6·9 → + */
export function Plus243StageExponentMark({
  stage,
  className,
  attached = false,
}: {
  stage: Plus243Stage;
  className?: string;
  /** true: 글자 우측 상단에 밀착 (243+ 연속 코드) */
  attached?: boolean;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const supClass = `ml-px inline-block align-baseline leading-none ${className ?? ''}`;

  if (attached) {
    if (kind === 'circle') {
      return (
        <span className={className} style={attachedWrapStyle} aria-hidden>
          <span
            className="block rounded-full border-solid border-current"
            style={{
              width: `${ATTACHED_CIRCLE_EM}em`,
              height: `${ATTACHED_CIRCLE_EM}em`,
              color: PLUS243_EXPONENT_ZERO_COLOR,
              borderWidth: ATTACHED_CIRCLE_BORDER_PX,
            }}
          />
        </span>
      );
    }
    if (kind === 'minus') {
      return (
        <span
          className={`font-black ${className ?? ''}`}
          style={{
            ...attachedWrapStyle,
            fontSize: `${ATTACHED_FONT_EM}em`,
            ...exponentHeavyStyle(color, ATTACHED_STROKE_PX),
          }}
        >
          −
        </span>
      );
    }
    return (
      <span
        className={`font-black ${className ?? ''}`}
        style={{
          ...attachedWrapStyle,
          fontSize: `${ATTACHED_FONT_EM}em`,
          ...exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR, ATTACHED_STROKE_PX),
        }}
      >
        +
      </span>
    );
  }

  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * 2;

  if (kind === 'circle') {
    return (
      <sup className={supClass} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: '0.5em',
            height: '0.5em',
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
            marginTop: '0.04em',
          }}
        />
      </sup>
    );
  }

  if (kind === 'minus') {
    return (
      <sup className={`${supClass} text-[0.78em] font-black`} style={exponentHeavyStyle(color)}>
        −
      </sup>
    );
  }

  return (
    <sup
      className={`${supClass} text-[0.74em] font-black`}
      style={exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR)}
    >
      +
    </sup>
  );
}

/** 알파벳(A/B/C) + 단계 지수(− / ○ / +) */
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
    <span
      className={`relative inline-block align-baseline font-mono leading-none ${className ?? ''}`}
    >
      <span className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>{letter}</span>
      <Plus243StageExponentMark stage={stage} attached />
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
  gapClassName = 'gap-0',
  letterClassName,
}: {
  plus: Pattern243Plus;
  className?: string;
  gapClassName?: string;
  letterClassName?: string;
}) {
  return (
    <span
      className={`inline-flex flex-nowrap items-baseline tracking-[-0.14em] ${gapClassName} ${className ?? ''}`}
    >
      {EGO_SCALE_PATTERN_ORDER.map((id, index) => (
        <Plus243ScaleEntryGlyph
          key={id}
          entry={plus.byScale[id]}
          letterClassName={letterClassName}
          className={index > 0 ? '-ml-[0.1em]' : undefined}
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
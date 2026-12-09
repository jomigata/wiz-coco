'use client';

import type { CSSProperties } from 'react';
import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_MINUS_COLOR,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_STROKE_PX,
  PLUS243_EXPONENT_ZERO_COLOR,
  PLUS243_EXPONENT_CIRCLE_BORDER_PX,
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

export type Plus243ExponentSize = 'sm' | 'md' | 'lg';

/** − / ○ / + 공통 — 글자 우측 상단 지수 슬롯 (○ 기준 정렬) */
function exponentSupSlotStyle(size: Plus243ExponentSize): CSSProperties {
  const topBySize: Record<Plus243ExponentSize, string> = {
    sm: '-0.5em',
    md: '-0.54em',
    lg: '-0.58em',
  };
  return {
    display: 'inline-block',
    verticalAlign: 'baseline',
    position: 'relative',
    top: topBySize[size],
    marginLeft: '-0.06em',
    lineHeight: 0,
    transform: 'scaleX(0.84)',
    transformOrigin: '0% 100%',
  };
}

/** 1·4·8 → 굵은 − / 2·5·7 → ○ / 3·6·9 → 굵은 + (우측 상단 지수) */
export function Plus243StageExponentMark({
  stage,
  className,
  size = 'sm',
}: {
  stage: Plus243Stage;
  className?: string;
  size?: Plus243ExponentSize;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const supClass = `inline-block leading-none ${className ?? ''}`;
  const slot = exponentSupSlotStyle(size);
  const strokeEm =
    size === 'lg' ? 0.9 : size === 'md' ? Math.max(PLUS243_EXPONENT_STROKE_PX, 0.78) : PLUS243_EXPONENT_STROKE_PX;
  const circleBorderPx =
    PLUS243_EXPONENT_CIRCLE_BORDER_PX * (size === 'lg' ? 1.35 : size === 'md' ? 1.15 : 1);
  const minusPlusEm = size === 'lg' ? '0.95em' : size === 'md' ? '0.84em' : '0.78em';
  const circleEm = size === 'lg' ? '0.54em' : size === 'md' ? '0.48em' : '0.44em';
  const plusEm = size === 'lg' ? '0.92em' : size === 'md' ? '0.8em' : '0.74em';

  if (kind === 'circle') {
    return (
      <sup className={supClass} style={slot} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: circleEm,
            height: circleEm,
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
          }}
        />
      </sup>
    );
  }

  if (kind === 'minus') {
    return (
      <sup
        className={`${supClass} font-black tracking-tighter`}
        style={{
          ...slot,
          fontSize: minusPlusEm,
          ...exponentHeavyStyle(PLUS243_EXPONENT_MINUS_COLOR, strokeEm),
        }}
      >
        −
      </sup>
    );
  }

  return (
    <sup
      className={`${supClass} font-black tracking-tighter`}
      style={{
        ...slot,
        fontSize: plusEm,
        ...exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR, strokeEm),
      }}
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
  exponentSize = 'sm',
  colorLetterByStage = false,
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
}) {
  const letter = tier.letter;
  const stage = tier.stage;
  const letterColor = colorLetterByStage ? plus243StageDigitColor(stage) : undefined;
  return (
    <span className={`inline-flex items-baseline font-mono leading-none ${className ?? ''}`}>
      <span
        className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}
        style={letterColor ? { color: letterColor } : undefined}
      >
        {letter}
        <Plus243StageExponentMark stage={stage} size={exponentSize} />
      </span>
    </span>
  );
}

export function Plus243ScaleEntryGlyph({
  entry,
  className,
  letterClassName,
  exponentSize,
  colorLetterByStage,
}: {
  entry: Plus243ScaleEntry;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
}) {
  return (
    <Plus243LetterStageGlyph
      tier={entry.tier}
      className={className}
      letterClassName={letterClassName}
      exponentSize={exponentSize}
      colorLetterByStage={colorLetterByStage}
    />
  );
}

/** CP→NP→A→FC→AC 연속 243+ 유형 */
export function Pattern243PlusCode({
  plus,
  className,
  gapClassName = 'gap-0',
  letterClassName,
  exponentSize = 'sm',
  colorLetterByStage = false,
}: {
  plus: Pattern243Plus;
  className?: string;
  gapClassName?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
}) {
  return (
    <span className={`inline-flex flex-nowrap items-baseline ${gapClassName} ${className ?? ''}`}>
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <Plus243ScaleEntryGlyph
          key={id}
          entry={plus.byScale[id]}
          letterClassName={letterClassName}
          exponentSize={exponentSize}
          colorLetterByStage={colorLetterByStage}
        />
      ))}
    </span>
  );
}

/** 레거시: 글자 + 지수 표기 */
export function Plus243TierToken({ tier, className }: { tier: Plus243Tier; className?: string }) {
  return <Plus243LetterStageGlyph tier={tier} className={className} />;
}

export { Pattern243PlusInline, Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';

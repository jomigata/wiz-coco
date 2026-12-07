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

function exponentHeavyStyle(color: string, strokePx = PLUS243_EXPONENT_STROKE_PX): CSSProperties {
  return {
    color,
    fontWeight: 900,
    WebkitTextStroke: `${strokePx}px currentColor`,
    paintOrder: 'stroke fill',
  };
}

/** 지수 기호만 좌우 폭을 약간 줄임 (세로 크기는 유지) */
const EXPONENT_NARROW_X: CSSProperties = {
  display: 'inline-block',
  transform: 'scaleX(0.84)',
  transformOrigin: '0% 88%',
};

export type Plus243ExponentSize = 'sm' | 'lg';

/** 1·4·7 → 굵은 − / 2·5·8 → ○ / 3·6·9 → 굵은 + (우측 상단 지수) */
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
  const color = plus243StageDigitColor(stage);
  const supClass = `inline-block align-baseline leading-none ${className ?? ''}`;
  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * (size === 'lg' ? 2.4 : 2);
  const minusPlusEm = size === 'lg' ? '0.92em' : '0.7em';
  const circleEm = size === 'lg' ? '0.52em' : '0.42em';

  if (kind === 'circle') {
    return (
      <sup className={supClass} style={EXPONENT_NARROW_X} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: circleEm,
            height: circleEm,
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
            marginTop: size === 'lg' ? '0.02em' : '0.04em',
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
          fontSize: minusPlusEm,
          ...exponentHeavyStyle(color, size === 'lg' ? 0.65 : PLUS243_EXPONENT_STROKE_PX),
          ...EXPONENT_NARROW_X,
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
        fontSize: size === 'lg' ? '0.88em' : '0.66em',
        ...exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR, size === 'lg' ? 0.65 : PLUS243_EXPONENT_STROKE_PX),
        ...EXPONENT_NARROW_X,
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

/** 접두 텍스트 + 243+ 코드 (예: 「243+ B°A−…」) */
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

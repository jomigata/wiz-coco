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

export type Plus243ExponentSize = 'sm' | 'md' | 'lg';

/** 지수만 단독(표 행 등) — 글자 없이 옆에 붙일 때 */
export type Plus243ExponentLayout = 'superscript' | 'corner';

const SIZE_METRICS: Record<
  Plus243ExponentSize,
  { minusPlusEm: string; circleEm: string; circleBorderMul: number; strokeMul: number }
> = {
  sm: { minusPlusEm: '0.68em', circleEm: '0.4em', circleBorderMul: 1.8, strokeMul: 1 },
  md: { minusPlusEm: '0.76em', circleEm: '0.44em', circleBorderMul: 2, strokeMul: 1.1 },
  lg: { minusPlusEm: '0.84em', circleEm: '0.48em', circleBorderMul: 2.4, strokeMul: 1.3 },
};

/** 글자 1자 슬롯 + 우측 상단 지수 (5연속 공백 없음) */
const CORNER_SLOT: Record<Plus243ExponentSize, { width: string; expLeft: string; expTop: string }> = {
  sm: { width: '1ch', expLeft: '0.52em', expTop: '-0.42em' },
  md: { width: '1ch', expLeft: '0.54em', expTop: '-0.46em' },
  lg: { width: '1ch', expLeft: '0.56em', expTop: '-0.5em' },
};

/** 1·4·7 → 굵은 − / 2·5·7 → ○ / 3·6·9 → 굵은 + */
export function Plus243StageExponentMark({
  stage,
  className,
  size = 'sm',
  layout = 'superscript',
}: {
  stage: Plus243Stage;
  className?: string;
  size?: Plus243ExponentSize;
  layout?: Plus243ExponentLayout;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const metrics = SIZE_METRICS[size];
  const Wrapper = layout === 'corner' ? 'span' : 'sup';
  const wrapClass =
    layout === 'corner'
      ? `pointer-events-none block leading-none ${className ?? ''}`
      : `inline-block align-[0.55em] leading-none ${className ?? ''}`;

  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * metrics.circleBorderMul;

  if (kind === 'circle') {
    return (
      <Wrapper className={wrapClass} aria-hidden>
        <span
          className="block rounded-full border-solid border-current"
          style={{
            width: metrics.circleEm,
            height: metrics.circleEm,
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
          }}
        />
      </Wrapper>
    );
  }

  if (kind === 'minus') {
    return (
      <Wrapper
        className={`${wrapClass} font-black`}
        style={{
          fontSize: metrics.minusPlusEm,
          lineHeight: 1,
          ...exponentHeavyStyle(color, PLUS243_EXPONENT_STROKE_PX * metrics.strokeMul),
        }}
      >
        −
      </Wrapper>
    );
  }

  return (
    <Wrapper
      className={`${wrapClass} font-black`}
      style={{
        fontSize: metrics.minusPlusEm,
        lineHeight: 1,
        ...exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR, PLUS243_EXPONENT_STROKE_PX * metrics.strokeMul),
      }}
    >
      +
    </Wrapper>
  );
}

/** 알파벳(A/B/C) + 단계 지수 — 지수는 글자 우측 상단, 5연속은 슬롯 폭 1ch로 맞춤 */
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
  const slot = CORNER_SLOT[exponentSize];

  return (
    <span
      className={`relative inline-block shrink-0 align-bottom overflow-visible font-mono leading-none ${
        letterClassName ?? 'text-sm font-semibold text-slate-700'
      } ${className ?? ''}`}
      style={{ width: slot.width, ...(letterColor ? { color: letterColor } : {}) }}
    >
      <span className="relative z-[1] block text-center leading-none">{letter}</span>
      <span
        className="pointer-events-none absolute z-[2]"
        style={{ left: slot.expLeft, top: slot.expTop }}
        aria-hidden
      >
        <Plus243StageExponentMark stage={stage} size={exponentSize} layout="corner" />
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

/** CP→NP→A→FC→AC 연속 243+ 유형 — 슬롯 1ch × 5, 지수는 글자 우상단 */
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
  const padTop = exponentSize === 'lg' ? 'pt-[0.42em]' : exponentSize === 'md' ? 'pt-[0.36em]' : 'pt-[0.3em]';

  return (
    <span
      className={`inline-flex flex-nowrap items-end tracking-[0] ${padTop} ${gapClassName} ${className ?? ''}`}
      style={{ letterSpacing: 0, wordSpacing: 0 }}
    >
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
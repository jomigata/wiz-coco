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

function Plus243StageExponentContent({ stage }: { stage: Plus243Stage }) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * 2;

  if (kind === 'circle') {
    return (
      <span
        className="inline-block rounded-full border-solid border-current"
        style={{
          width: '0.5em',
          height: '0.5em',
          color: PLUS243_EXPONENT_ZERO_COLOR,
          borderWidth: circleBorderPx,
        }}
      />
    );
  }

  if (kind === 'minus') {
    return (
      <span className="text-[0.78em] font-black leading-none" style={exponentHeavyStyle(color)}>
        −
      </span>
    );
  }

  return (
    <span className="text-[0.74em] font-black leading-none" style={exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR)}>
      +
    </span>
  );
}

/** 표에 단독 표기(9단계 열 등) */
export function Plus243StageExponentMark({
  stage,
  className,
}: {
  stage: Plus243Stage;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center justify-center leading-none ${className ?? ''}`}>
      <Plus243StageExponentContent stage={stage} />
    </span>
  );
}

/** 알파벳(A/B/C) 좌측 상단에 지수(− / ○ / +)를 붙임 */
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
      <span className={`relative inline-block text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>
        <span
          className="pointer-events-none absolute left-0 top-0 z-[1] leading-none"
          style={{ transform: 'translate(-38%, -48%)' }}
          aria-hidden
        >
          <Plus243StageExponentContent stage={stage} />
        </span>
        {letter}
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
  gapClassName = 'gap-1',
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

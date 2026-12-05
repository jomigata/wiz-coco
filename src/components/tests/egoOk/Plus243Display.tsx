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

/** 1·4·7 → 굵은 − / 2·5·8 → ○ / 3·6·9 → 굵은 + (우측 상단 지수) */
export function Plus243StageExponentMark({
  stage,
  className,
  compact = false,
}: {
  stage: Plus243Stage;
  className?: string;
  /** 글자 폭 안에 겹쳐 넣을 때 — 수평 너비 최소화 */
  compact?: boolean;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const stroke = compact ? PLUS243_EXPONENT_STROKE_PX * 0.9 : PLUS243_EXPONENT_STROKE_PX;
  const circleBorderPx = stroke * (compact ? 1.65 : 2);
  const Tag = compact ? 'span' : 'sup';
  const tagClass = compact
    ? `inline-block leading-none ${className ?? ''}`
    : `ml-px inline-block align-baseline leading-none ${className ?? ''}`;

  if (kind === 'circle') {
    const size = compact ? '0.26em' : '0.5em';
    return (
      <Tag className={tagClass} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: size,
            height: size,
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
          }}
        />
      </Tag>
    );
  }

  if (kind === 'minus') {
    return (
      <Tag
        className={`${tagClass} font-black ${compact ? 'text-[0.52em]' : 'text-[0.78em]'}`}
        style={exponentHeavyStyle(color, stroke)}
      >
        −
      </Tag>
    );
  }

  return (
    <Tag
      className={`${tagClass} font-black ${compact ? 'text-[0.5em]' : 'text-[0.74em]'}`}
      style={exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR, stroke)}
    >
      +
    </Tag>
  );
}

/** 알파벳(A/B/C) + 단계 지수(− / ○ / +) — 지수는 글자 우상단에 겹침 */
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
      className={`relative -mr-[0.22em] inline-block w-[1ch] shrink-0 text-center font-mono leading-none last:mr-0 ${className ?? ''}`}
    >
      <span className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>{letter}</span>
      <span
        className="pointer-events-none absolute left-[0.78em] top-[-0.38em] origin-bottom-left"
        aria-hidden
      >
        <Plus243StageExponentMark stage={stage} compact />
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
      className={`inline-flex flex-nowrap items-baseline tracking-tighter ${gapClassName} ${className ?? ''}`}
    >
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

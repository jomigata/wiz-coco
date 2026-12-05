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

function Plus243StageExponentMarkBody({
  stage,
  className,
}: {
  stage: Plus243Stage;
  className?: string;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const wrapClass = `inline-block leading-none ${className ?? ''}`;
  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * 2;

  if (kind === 'circle') {
    return (
      <span className={wrapClass} aria-hidden>
        <span
          className="block rounded-full border-solid border-current"
          style={{
            width: '0.46em',
            height: '0.46em',
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
          }}
        />
      </span>
    );
  }

  if (kind === 'minus') {
    return (
      <span className={`${wrapClass} text-[0.78em] font-black`} style={exponentHeavyStyle(color)}>
        −
      </span>
    );
  }

  return (
    <span className={`${wrapClass} text-[0.74em] font-black`} style={exponentHeavyStyle(PLUS243_EXPONENT_PLUS_COLOR)}>
      +
    </span>
  );
}

/** anchored: 알파벳 우측 상단에 붙일 때(글리프 내부). 미설정 시 단독 열(9단계)용 baseline 표기 */
export function Plus243StageExponentMark({
  stage,
  className,
  anchored = false,
}: {
  stage: Plus243Stage;
  className?: string;
  anchored?: boolean;
}) {
  const body = <Plus243StageExponentMarkBody stage={stage} className={className} />;
  if (anchored) return body;
  return <sup className="ml-px inline-block align-baseline leading-none">{body}</sup>;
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
      className={`relative inline-block align-baseline pr-[0.34em] font-mono leading-none ${className ?? ''}`}
    >
      <span className={`text-sm font-semibold leading-none text-slate-700 ${letterClassName ?? ''}`}>{letter}</span>
      <span
        className="pointer-events-none absolute leading-none"
        style={{ top: '-0.02em', left: '100%', transform: 'translate(-38%, -54%)' }}
      >
        <Plus243StageExponentMark stage={stage} anchored />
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

'use client';

import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_ZERO_COLOR,
  plus243StageDigitColor,
  plus243StageExponentGlyph,
  type Pattern243Plus,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';

/** 1·4·7 → 굵은 − / 2·5·8 → 0 / 3·6·9 → 굵은 + (우측 상단 지수) */
export function Plus243StageExponentMark({
  stage,
  className,
}: {
  stage: Plus243Stage;
  className?: string;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = plus243StageDigitColor(stage);
  const supClass = `ml-px inline-block align-baseline leading-none ${className ?? ''}`;

  if (kind === 'circle') {
    return (
      <sup
        className={`${supClass} text-[0.58em] font-bold tabular-nums`}
        style={{ color: PLUS243_EXPONENT_ZERO_COLOR }}
      >
        0
      </sup>
    );
  }

  if (kind === 'minus') {
    return (
      <sup
        className={`${supClass} text-[0.74em] font-black`}
        style={{
          color,
          fontWeight: 900,
          WebkitTextStroke: '0.55px currentColor',
          paintOrder: 'stroke fill',
        }}
      >
        −
      </sup>
    );
  }

  return (
    <sup
      className={`${supClass} text-[0.68em] font-black`}
      style={{ color: PLUS243_EXPONENT_PLUS_COLOR, fontWeight: 800 }}
    >
      +
    </sup>
  );
}

/** 알파벳(A/B/C) + 단계 지수(− / 0 / +) */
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
    <span className={`inline-flex items-baseline font-mono ${className ?? ''}`}>
      <span className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>
        {letter}
        <Plus243StageExponentMark stage={stage} />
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

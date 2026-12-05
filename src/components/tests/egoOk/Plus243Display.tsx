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
const EXPONENT_NARROW_X_SUP: CSSProperties = {
  display: 'inline-block',
  transform: 'scaleX(0.84)',
  transformOrigin: '0% 88%',
};

const EXPONENT_NARROW_X_MID: CSSProperties = {
  display: 'inline-block',
  transform: 'scaleX(0.84)',
  transformOrigin: '50% 50%',
};

/** 6단계: 짝수 A+·B+·C+ → 굵은 + / 홀수 A-·B-·C- → 굵은 − */
export function Plus243StageExponentMark({
  stage,
  className,
  plusColor = PLUS243_EXPONENT_PLUS_COLOR,
  minusColor,
  exponentEmClass,
  position = 'middle',
}: {
  stage: Plus243Stage;
  className?: string;
  /** 기본 진한 푸른 + ; 차트 축 등에서 빨강 지정 가능 */
  plusColor?: string;
  /** 미지정 시 단계 구간색 */
  minusColor?: string;
  /** 지수 +/− 상대 크기 (예: text-[1em]) */
  exponentEmClass?: string;
  /** 기본은 알파벳 세로 가운데; `superscript`는 레거시 */
  position?: 'superscript' | 'middle';
}) {
  const kind = plus243StageExponentGlyph(stage);
  const color = minusColor ?? plus243StageDigitColor(stage);
  const isMid = position === 'middle';
  const narrow = isMid ? EXPONENT_NARROW_X_MID : EXPONENT_NARROW_X_SUP;
  const MarkTag = isMid ? 'span' : 'sup';
  const markClass = isMid
    ? `inline-flex items-center leading-none ${className ?? ''}`
    : `inline-block align-baseline leading-none ${className ?? ''}`;
  const minusEm = exponentEmClass ?? (isMid ? 'text-[0.85em]' : 'text-[0.7em]');
  const plusEm = exponentEmClass ?? (isMid ? 'text-[0.82em]' : 'text-[0.66em]');
  const circleBorderPx = PLUS243_EXPONENT_STROKE_PX * 2;

  if (kind === 'circle') {
    return (
      <MarkTag className={markClass} style={narrow} aria-hidden>
        <span
          className="inline-block rounded-full border-solid border-current"
          style={{
            width: '0.42em',
            height: '0.42em',
            color: PLUS243_EXPONENT_ZERO_COLOR,
            borderWidth: circleBorderPx,
            marginTop: '0.04em',
          }}
        />
      </MarkTag>
    );
  }

  if (kind === 'minus') {
    return (
      <MarkTag
        className={`${markClass} ${minusEm} font-black tracking-tighter`}
        style={{ ...exponentHeavyStyle(color), ...narrow }}
      >
        −
      </MarkTag>
    );
  }

  return (
    <MarkTag
      className={`${markClass} ${plusEm} font-black tracking-tighter`}
      style={{ ...exponentHeavyStyle(plusColor), ...narrow }}
    >
      +
    </MarkTag>
  );
}

/** 한 줄: A±(N단계) 또는 N단계(A±) */
export function Plus243LetterStageParenLabel({
  tier,
  letterClassName,
  suffixClassName,
  exponentPlusColor,
  exponentMinusColor,
  exponentEmClass,
  exponentPosition = 'middle',
  className,
  layout = 'patternStage',
}: {
  tier: Plus243Tier;
  letterClassName?: string;
  suffixClassName?: string;
  exponentPlusColor?: string;
  exponentMinusColor?: string;
  exponentEmClass?: string;
  exponentPosition?: 'superscript' | 'middle';
  className?: string;
  layout?: 'patternStage' | 'stagePattern';
}) {
  const stageTextClass = suffixClassName ?? letterClassName ?? '';
  const glyph = (
    <Plus243LetterStageGlyph
      tier={tier}
      letterClassName={letterClassName}
      exponentPlusColor={exponentPlusColor}
      exponentMinusColor={exponentMinusColor}
      exponentEmClass={exponentEmClass}
      exponentPosition={exponentPosition}
    />
  );
  const rowAlign =
    exponentPosition === 'superscript' ? 'items-baseline' : 'items-center';
  return (
    <span
      className={`inline-flex max-w-full whitespace-nowrap leading-none ${rowAlign} ${className ?? ''}`}
    >
      {layout === 'stagePattern' ? (
        <>
          <span className={stageTextClass}>
            {tier.stage}단계{'\u00A0'}
          </span>
          <span className={`inline-flex items-center ${stageTextClass}`}>
            <span>(</span>
            {glyph}
            <span>)</span>
          </span>
        </>
      ) : (
        <>
          {glyph}
          <span className={stageTextClass}>({tier.stage}단계)</span>
        </>
      )}
    </span>
  );
}

/** 알파벳(A/B/C) + 패턴 지수(− / +) */
export function Plus243LetterStageGlyph({
  tier,
  className,
  letterClassName,
  exponentPlusColor,
  exponentMinusColor,
  exponentEmClass,
  exponentPosition = 'middle',
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
  exponentPlusColor?: string;
  exponentMinusColor?: string;
  exponentEmClass?: string;
  exponentPosition?: 'superscript' | 'middle';
}) {
  const letter = tier.letter;
  const stage = tier.stage;
  const align =
    exponentPosition === 'superscript' ? 'items-baseline' : 'items-center';
  const mark = (
    <Plus243StageExponentMark
      stage={stage}
      plusColor={exponentPlusColor}
      minusColor={exponentMinusColor}
      exponentEmClass={exponentEmClass}
      position={exponentPosition}
    />
  );
  if (exponentPosition === 'superscript') {
    return (
      <span className={`inline-flex ${align} font-mono ${className ?? ''}`}>
        <span className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>
          {letter}
          {mark}
        </span>
      </span>
    );
  }
  return (
    <span className={`inline-flex ${align} font-mono ${className ?? ''}`}>
      <span className={`text-sm font-semibold text-slate-700 ${letterClassName ?? ''}`}>
        {letter}
      </span>
      {mark}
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
    <span className={`inline-flex flex-wrap items-center ${gapClassName} ${className ?? ''}`}>
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <Plus243ScaleEntryGlyph key={id} entry={plus.byScale[id]} letterClassName={letterClassName} />
      ))}
    </span>
  );
}

/** 접두 텍스트 + 243+ 코드 (예: 「243+ A+B-…」) */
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
    <span className={`inline-flex flex-wrap items-center gap-1 ${className ?? ''}`}>
      {prefix ? <span className="text-xs font-semibold text-slate-600">{prefix}</span> : null}
      <Pattern243PlusCode plus={plus} />
    </span>
  );
}

/** 레거시: 글자 + 지수 표기 */
export function Plus243TierToken({ tier, className }: { tier: Plus243Tier; className?: string }) {
  return <Plus243LetterStageGlyph tier={tier} className={className} />;
}

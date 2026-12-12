'use client';

import type { CSSProperties } from 'react';
import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_MINUS_COLOR,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_STROKE_PX,
  plus243StageDigitColor,
  plus243StageExponentGlyph,
  type Pattern243Plus,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';

function exponentHeavyStyle(
  color: string,
  strokePx = PLUS243_EXPONENT_STROKE_PX,
  strokeColor?: string,
): CSSProperties {
  return {
    color,
    fontWeight: 900,
    WebkitTextStroke: `${strokePx}px ${strokeColor ?? color}`,
    paintOrder: 'stroke fill',
  };
}

const EXPONENT_ON_DARK_FILL = '#ffffff';
const EXPONENT_ON_DARK_STROKE = '#0f172a';

export type Plus243ExponentSize = 'sm' | 'md' | 'lg';

/**
 * CP·NP·A·FC·AC 다섯 글자 간격 — 이고-오케이 그램 하단 243+ 칩과 동일 (타당도 탭·전체 결과 그래프 푸터).
 */
export const PLUS243_CODE_LETTER_GAP_CLASS = 'gap-px';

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
  onDarkPanel = false,
  color,
}: {
  stage: Plus243Stage;
  className?: string;
  size?: Plus243ExponentSize;
  /** 어두운 칩·패널 위 — +/−를 흰색·굵은 외곽선으로 */
  onDarkPanel?: boolean;
  /** 글자와 같은 색. 타이틀 배경에 묻히지 않게 맞출 때 */
  color?: string;
}) {
  const kind = plus243StageExponentGlyph(stage);
  const supClass = `inline-block leading-none ${className ?? ''}`;
  const slot = exponentSupSlotStyle(size);
  const strokeEm = onDarkPanel
    ? size === 'lg'
      ? 1
      : size === 'md'
        ? 0.92
        : 0.88
    : size === 'lg'
      ? 0.9
      : size === 'md'
        ? Math.max(PLUS243_EXPONENT_STROKE_PX, 0.78)
        : PLUS243_EXPONENT_STROKE_PX;
  const minusColor = color ?? (onDarkPanel ? EXPONENT_ON_DARK_FILL : PLUS243_EXPONENT_MINUS_COLOR);
  const plusColor = color ?? (onDarkPanel ? EXPONENT_ON_DARK_FILL : PLUS243_EXPONENT_PLUS_COLOR);
  const minusPlusStroke = color ? '#0f172a' : onDarkPanel ? EXPONENT_ON_DARK_STROKE : undefined;
  const minusPlusEm = size === 'lg' ? '0.95em' : size === 'md' ? '0.84em' : '0.78em';
  const plusEm = size === 'lg' ? '0.92em' : size === 'md' ? '0.8em' : '0.74em';

  if (kind === 'circle') {
    return null;
  }

  if (kind === 'minus') {
    return (
      <sup
        className={`${supClass} font-black tracking-tighter`}
        style={{
          ...slot,
          fontSize: minusPlusEm,
          ...exponentHeavyStyle(minusColor, strokeEm, minusPlusStroke),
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
        ...exponentHeavyStyle(plusColor, strokeEm, minusPlusStroke),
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
  exponentOnDarkPanel = false,
  exponentColor,
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
  exponentOnDarkPanel?: boolean;
  /** 지수 색. 없으면 글자 단계색(colorLetterByStage)과 맞춤 */
  exponentColor?: string;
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
        <Plus243StageExponentMark
          stage={stage}
          size={exponentSize}
          onDarkPanel={exponentOnDarkPanel}
          color={exponentColor ?? letterColor}
        />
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
  exponentOnDarkPanel,
}: {
  entry: Plus243ScaleEntry;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
  exponentOnDarkPanel?: boolean;
}) {
  return (
    <Plus243LetterStageGlyph
      tier={entry.tier}
      className={className}
      letterClassName={letterClassName}
      exponentSize={exponentSize}
      colorLetterByStage={colorLetterByStage}
      exponentOnDarkPanel={exponentOnDarkPanel}
    />
  );
}

/** CP→NP→A→FC→AC 연속 243+ 유형 */
export function Pattern243PlusCode({
  plus,
  className,
  gapClassName = PLUS243_CODE_LETTER_GAP_CLASS,
  letterClassName,
  exponentSize = 'sm',
  colorLetterByStage = false,
  exponentOnDarkPanel = false,
  letterAlign = 'baseline',
}: {
  plus: Pattern243Plus;
  className?: string;
  gapClassName?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
  exponentOnDarkPanel?: boolean;
  /** 칩·배경 블록 안 세로 중앙에 가깝게 */
  letterAlign?: 'baseline' | 'center';
}) {
  const alignClass = letterAlign === 'center' ? 'items-center' : 'items-baseline';
  return (
    <span className={`inline-flex w-max flex-nowrap ${alignClass} ${gapClassName} ${className ?? ''}`}>
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <Plus243ScaleEntryGlyph
          key={id}
          entry={plus.byScale[id]}
          letterClassName={letterClassName}
          exponentSize={exponentSize}
          colorLetterByStage={colorLetterByStage}
          exponentOnDarkPanel={exponentOnDarkPanel}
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

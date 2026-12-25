'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  PLUS243_EXPONENT_MINUS_COLOR,
  PLUS243_EXPONENT_PLUS_COLOR,
  PLUS243_EXPONENT_STROKE_PX,
  plus243StageDigitColor,
  plus243StageDigitColorOnLight,
  plus243StageExponentGlyph,
  formatPlus243PatternLabelForStage,
  rawScoreToPlus243Tier,
  type Pattern243Plus,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import {
  EGO_OK_REPORT_ACCENT,
  plus243KeyAccentPaletteDark,
} from '@/components/tests/egoOk/egoOkReportTextAccent';
import { renderReportTextWithAccentCap } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { normalizeReportProse } from '@/lib/egoOkReportProseFormat';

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

/** CP·NP·A·FC·AC 라벨 색 (어두운 패널 기본) */
export const PLUS243_EGO_ID_COLOR: Record<EgoScaleId, string> = {
  CP: '#fb7185',
  NP: '#34d399',
  A: '#7dd3fc',
  FC: '#fbbf24',
  AC: '#c4b5fd',
};

export const PLUS243_EGO_ID_COLOR_ON_LIGHT: Record<EgoScaleId, string> = {
  CP: '#be123c',
  NP: '#047857',
  A: '#0369a1',
  FC: '#b45309',
  AC: '#6d28d9',
};

/** 막대 그래프 하단 — 자아별 배경에 243+ 알파벳 꽉 차게 */
export const PLUS243_EGO_PATTERN_BG: Record<EgoScaleId, string> = {
  CP: '#fb7185',
  NP: '#34d399',
  A: '#38bdf8',
  FC: '#fbbf24',
  AC: '#a78bfa',
};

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
  onLightPanel = false,
  letterAlign = 'baseline',
  exponentColor,
}: {
  tier: Plus243Tier;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
  exponentOnDarkPanel?: boolean;
  /** 밝은 회색 차트 등 — 단계색·지수 대비 강화 */
  onLightPanel?: boolean;
  /** 정사각 칩 등 — 세로·가로 중앙 정렬 */
  letterAlign?: 'baseline' | 'center';
  /** 지수 색. 없으면 글자 단계색(colorLetterByStage)과 맞춤 */
  exponentColor?: string;
}) {
  const letter = tier.letter;
  const stage = tier.stage;
  const letterColor = colorLetterByStage
    ? onLightPanel
      ? plus243StageDigitColorOnLight(stage)
      : plus243StageDigitColor(stage)
    : undefined;
  const defaultTextClass = onLightPanel ? 'font-bold text-slate-900' : 'text-sm font-semibold text-slate-700';
  const alignClass =
    letterAlign === 'center' ? 'inline-flex items-center justify-center' : 'inline-flex items-baseline';
  return (
    <span className={`${alignClass} font-mono leading-none ${className ?? ''}`}>
      <span
        className={`${defaultTextClass} ${letterClassName ?? ''}`}
        style={letterColor ? { color: letterColor } : undefined}
      >
        {letter}
        <Plus243StageExponentMark
          stage={stage}
          size={exponentSize}
          onDarkPanel={!onLightPanel && exponentOnDarkPanel}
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
  onLightPanel,
}: {
  entry: Plus243ScaleEntry;
  className?: string;
  letterClassName?: string;
  exponentSize?: Plus243ExponentSize;
  colorLetterByStage?: boolean;
  exponentOnDarkPanel?: boolean;
  onLightPanel?: boolean;
}) {
  return (
    <Plus243LetterStageGlyph
      tier={entry.tier}
      className={className}
      letterClassName={letterClassName}
      exponentSize={exponentSize}
      colorLetterByStage={colorLetterByStage}
      exponentOnDarkPanel={exponentOnDarkPanel}
      onLightPanel={onLightPanel}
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
  variant = 'inline',
  blockSurface = 'dark',
  showEgoIdOnBlocks = true,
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
  variant?: 'inline' | 'blocks';
  blockSurface?: 'dark' | 'light';
  showEgoIdOnBlocks?: boolean;
}) {
  const alignClass = letterAlign === 'center' ? 'items-center' : 'items-baseline';
  if (variant === 'blocks') {
    const blockBg =
      blockSurface === 'light' ? 'bg-white/90 shadow-sm' : 'bg-slate-950/85 shadow-md shadow-black/25';
    return (
      <span className={`inline-flex w-max flex-nowrap gap-1 ${className ?? ''}`}>
        {EGO_SCALE_PATTERN_ORDER.map((id) => {
          const entry = plus.byScale[id];
          const stage = entry.tier.stage;
          const bandColor = colorLetterByStage
            ? blockSurface === 'light'
              ? plus243StageDigitColorOnLight(stage)
              : plus243StageDigitColor(stage)
            : '#94a3b8';
          const egoColor =
            blockSurface === 'light' ? PLUS243_EGO_ID_COLOR_ON_LIGHT[id] : PLUS243_EGO_ID_COLOR[id];
          return (
            <span
              key={id}
              className={`inline-flex min-w-[2.35rem] flex-col items-center justify-center rounded-lg border-2 px-1.5 py-1 ${blockBg}`}
              style={{ borderColor: bandColor }}
              title={`${id} ${entry.tier.label}`}
            >
              {showEgoIdOnBlocks ? (
                <span className="text-[9px] font-bold leading-none tracking-wide" style={{ color: egoColor }}>
                  {id}
                </span>
              ) : null}
              <Plus243ScaleEntryGlyph
                entry={entry}
                letterClassName={letterClassName ?? '!text-[15px] font-bold leading-none'}
                exponentSize={exponentSize}
                colorLetterByStage={colorLetterByStage}
                exponentOnDarkPanel={exponentOnDarkPanel}
                onLightPanel={blockSurface === 'light'}
                className={showEgoIdOnBlocks ? 'mt-0.5' : undefined}
              />
            </span>
          );
        })}
      </span>
    );
  }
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

/** 상담 요약 — CP (3단계) 형식 (원점수·알파벳은 차트 하단 스트립) */
export function Plus243ProfileScaleChips({
  egogram,
  surface = 'dark',
}: {
  egogram: readonly EgoOkScaleScore[];
  surface?: 'dark' | 'light';
}) {
  const egoColors = surface === 'light' ? PLUS243_EGO_ID_COLOR_ON_LIGHT : PLUS243_EGO_ID_COLOR;
  const shellClass =
    surface === 'light'
      ? 'border-slate-300/80 bg-white/95 text-slate-900 shadow-sm'
      : 'border-white/12 bg-slate-950/60 text-white';
  return (
    <span className="flex flex-wrap gap-2">
      {EGO_SCALE_PATTERN_ORDER.map((id) => {
        const scale = egogram.find((row) => row.id === id);
        if (!scale) return null;
        const tier = rawScoreToPlus243Tier(scale.raw);
        const bandColor =
          surface === 'light' ? plus243StageDigitColorOnLight(tier.stage) : plus243StageDigitColor(tier.stage);
        return (
          <span
            key={id}
            className={`inline-flex min-w-[5.5rem] flex-col items-center rounded-xl border-2 px-2.5 py-2 text-center ${shellClass}`}
            style={{ borderColor: bandColor }}
            title={`${id} ${scale.raw}점 · ${tier.stage}단계 · ${tier.label}`}
          >
            <span className="text-[11px] font-bold tracking-wide sm:text-xs" style={{ color: egoColors[id] }}>
              {id}
            </span>
            <span className="mt-1 tabular-nums text-xs font-bold sm:text-sm" style={{ color: bandColor }}>
              ({tier.stage}단계)
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** 레거시: 글자 + 지수 표기 */
export function Plus243TierToken({ tier, className }: { tier: Plus243Tier; className?: string }) {
  return <Plus243LetterStageGlyph tier={tier} className={className} />;
}

/** 해석 문장에서 자아·특성·단계·구간 등 핵심 단어만 색으로 구분 (긴 구문 우선) */
const PLUS243_KEY_TOKEN =
  /(「[^」]+」|\((?:CP|NP|A|FC|AC)\)|AC 억압 · 독단|억압 · 독단|구체적 요청|스트레스 누적|비판적 부모|양육적 부모|성인 자아|자유로운 아이|순응하는 아이|규칙·책임|돌봄·격려|생각·판단|표현·즐거움|배려·맞춤|책임·원칙|돌봄·배려|이성·판단|감정·표현|순응·협조|규칙과 책임|원칙과 책임|비판과 통제|돌봄과 격려|배려와 격려|사실과 계획|표현과 즐거움|자발적인 표현|충동과 즉흥|협력과 경청|머리로 먼저 결론|눈치보거나 맞추려는 힘|맞추는 힘|자기 욕구|과민|불평|재검사 권고|조건부 해석|유효한 프로파일|강한 불일치|주의 요함|조금주의|동일수준|자타긍정|자타부정|자타평평형|타인긍정|타인부정|자기긍정|자기부정|무효|CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|U\+|U−|I\+|I−|[0-9]+단계|권장 구간|권장|부족|과잉|주의|정상|유지|급선무|한 단계|매우 낮음|올리기|내리기|키우기)/g;

type Plus243KeyPalette = {
  cp: string;
  np: string;
  a: string;
  fc: string;
  ac: string;
  stage: string;
  ok: string;
  low: string;
  high: string;
};

const PLUS243_KEY_TONE_DARK: Plus243KeyPalette = plus243KeyAccentPaletteDark();

const PLUS243_KEY_TONE_LIGHT: Plus243KeyPalette = {
  cp: '#be123c',
  np: '#047857',
  a: '#0369a1',
  fc: '#b45309',
  ac: '#6d28d9',
  stage: '#b45309',
  ok: '#047857',
  low: '#0369a1',
  high: '#be185d',
};

const CP_TRAITS = new Set([
  'CP',
  '비판적 부모',
  '규칙·책임',
  '규칙과 책임',
  '원칙과 책임',
  '책임·원칙',
  '비판과 통제',
]);
const NP_TRAITS = new Set([
  'NP',
  '양육적 부모',
  '돌봄·격려',
  '돌봄과 격려',
  '배려와 격려',
  '돌봄·배려',
  '챙김',
]);
const A_TRAITS = new Set(['A', '성인 자아', '생각·판단', '이성·판단', '사실과 계획', '머리로 먼저 결론']);
const FC_TRAITS = new Set([
  'FC',
  '자유로운 아이',
  '표현·즐거움',
  '표현과 즐거움',
  '감정·표현',
  '자발적인 표현',
  '충동과 즉흥',
]);
const AC_TRAITS = new Set([
  'AC',
  '순응하는 아이',
  '배려·맞춤',
  '순응·협조',
  '협력과 경청',
  '눈치보거나 맞추려는 힘',
  '맞추는 힘',
  '자기 욕구',
]);

function plus243KeyTone(token: string, palette: Plus243KeyPalette): string | undefined {
  if (token === '(CP)') return palette.cp;
  if (token === '(NP)') return palette.np;
  if (token === '(A)') return palette.a;
  if (token === '(FC)') return palette.fc;
  if (token === '(AC)') return palette.ac;
  if (token.startsWith('「')) return palette.ac;
  if (token === '구체적 요청') return palette.a;
  if (token === 'AC 억압 · 독단' || token === '억압 · 독단') return palette.high;
  if (token === '과민' || token === '불평' || token === '스트레스 누적') return palette.high;
  if (CP_TRAITS.has(token)) return palette.cp;
  if (NP_TRAITS.has(token)) return palette.np;
  if (A_TRAITS.has(token)) return palette.a;
  if (FC_TRAITS.has(token)) return palette.fc;
  if (AC_TRAITS.has(token)) return palette.ac;
  if (/^[0-9]+단계$/.test(token) || token === '한 단계') return palette.stage;
  if (token === '권장' || token === '권장 구간' || token === '유지') return palette.ok;
  if (token === '부족' || token === '매우 낮음' || token === '올리기' || token === '키우기') return palette.low;
  if (token === '과잉' || token === '주의' || token === '급선무' || token === '내리기') return palette.high;
  if (token === '무효' || token === '재검사 권고' || token === '강한 불일치') return palette.high;
  if (
    token === '조건부 해석' ||
    token === '주의 요함' ||
    token === '조금주의'
  ) {
    return palette.stage;
  }
  if (token === '정상' || token === '유효한 프로파일' || token === '동일수준') return palette.ok;
  if (
    token === '자타긍정' ||
    token === '타인긍정' ||
    token === '자기긍정'
  ) {
    return palette.ok;
  }
  if (
    token === '자타부정' ||
    token === '타인부정' ||
    token === '자기부정'
  ) {
    return palette.high;
  }
  if (token === '자타평평형') return palette.a;
  if (token === 'U+' || token === 'I+') return palette.ok;
  if (token === 'U−' || token === 'I−') return palette.high;
  return undefined;
}

export function Plus243KeyText({
  text,
  onLight = false,
}: {
  text: string;
  /** 밝은 배경(요약 카드 등)에서 더 진한 색 */
  onLight?: boolean;
}) {
  const palette = onLight ? PLUS243_KEY_TONE_LIGHT : PLUS243_KEY_TONE_DARK;
  const prose = normalizeReportProse(text).replace(/\n+/g, ' ');
  return (
    <>
      {renderReportTextWithAccentCap(prose, PLUS243_KEY_TOKEN, (token) => plus243KeyTone(token, palette), {
        keyPrefix: 'k',
      })}
    </>
  );
}

/** 9단계 숫자 뒤 회색 (A / B+ / C−) — flex 줄에서 숫자·괄호 사이 ml-1 */
export function Plus243StagePatternParen({ stage }: { stage: number }) {
  const label = formatPlus243PatternLabelForStage(stage);
  if (!label) return null;
  return <span className="ml-1 font-normal text-slate-500">{`(${label})`}</span>;
}

/** 상담 문장 — N단계 뒤 243+ 패턴 괄호 */
export function Plus243CounselLineWithStagePattern({ text }: { text: string }) {
  const re = /(\d+)단계/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const matcher = new RegExp(re.source, 'g');
  while ((match = matcher.exec(text)) !== null) {
    const index = match.index;
    if (index > last) {
      nodes.push(<Plus243KeyText key={`pre-${last}`} text={text.slice(last, index)} />);
    }
    const stageNum = Number(match[1]);
    nodes.push(
      <span key={`st-${index}`}>
        {match[1]}단계
        <Plus243StagePatternParen stage={stageNum} />
      </span>,
    );
    last = index + match[0].length;
  }
  if (!nodes.length) return <Plus243KeyText text={text} />;
  if (last < text.length) {
    nodes.push(<Plus243KeyText key={`post-${last}`} text={text.slice(last)} />);
  }
  return <>{nodes}</>;
}

/** 장·단점 plain 문장 — 긴 구문 우선 (egoOkTraitOverviewPlainBlend) */
const TRAIT_OVERVIEW_PLAIN_PHRASES =
  '원칙·책임|비판과 통제|감정과 놀이|생각과 조율|표현과 즐거움|맞추기와 양보|맞추기가 표현|단단한 말투|원칙과 규칙|규칙과 약속|책임감|관심사와 태도|차분한 판단';

/**
 * 탭 1 장·단점 — 반드시 **단일 캡처 그룹** 하나만 (split이 매칭 구간을 배열에 넣음).
 * `(?:…)` 비캡처·PLUS243 내 중첩 캡처를 쓰면 강조 단어가 split에서 빠져 문장이 깨짐.
 */
const TRAIT_OVERVIEW_KEY_ALT = [
  TRAIT_OVERVIEW_PLAIN_PHRASES,
  '규칙·책임',
  '돌봄·격려',
  '생각·판단',
  '표현·즐거움',
  '배려·맞춤',
  '순응·협조',
  '이고그램',
  '곡선',
  '복합형',
  '[VNMAWM]형',
  '에너지',
  '풍부',
  '관심사',
  '태도',
  '분명하게',
  '중심',
  '질서',
  '차갑게',
  '따뜻함',
  '돌봄',
  '속마음',
  '맞추기',
  '양보',
  '조율',
  '정리',
  '활력',
  '균형',
  '극단',
  '소진',
  '경직',
  '유연성',
  '자존감',
  '무감정',
  '기계적',
  '안정감',
  '즉흥',
  '충동',
  '쾌락',
  '공감',
  '협력',
  '맞춤',
  '창의',
  '즐거움',
  '책임',
  '비판적이고',
  '비판적한',
  '비판적',
  '엄격',
  '독단',
  '온화하게',
  '온화',
  '모성',
  '과보호',
  '돌보는',
  '돌보',
  '규칙과',
  '약속',
  '논리',
  '효율',
  '의사결정',
  '판단',
  '표현',
  '자발',
  '창조',
  '즐거',
  '순응',
  '타협',
  '협조',
  '눈치',
  '맞추',
  '위축',
  '분노',
  '과민',
  '통제',
  '스트레스',
  '살아',
  '드러남',
  '드러납니다',
  '나타납니다',
  '나타날',
  '또렷',
  '경향',
  '면이',
  '모습',
  '함께',
  '이번 검사',
  '가깝습니다',
  '보입니다',
  '보일',
].join('|');

const TRAIT_OVERVIEW_KEY_TOKEN = new RegExp(`(${TRAIT_OVERVIEW_KEY_ALT})`, 'g');

function traitOverviewKeyTone(token: string, palette: Plus243KeyPalette): string | undefined {
  const base = plus243KeyTone(token, palette);
  if (base) return base;

  if (
    token === '원칙·책임' ||
    token === '원칙과 규칙' ||
    token === '비판과 통제' ||
    token === '규칙과 약속' ||
    token === '책임감' ||
    token === '질서' ||
    token === '책임' ||
    token === '비판'
  ) {
    return palette.cp;
  }
  if (
    token === '따뜻함' ||
    token === '돌봄' ||
    token === '공감' ||
    /^돌보/.test(token) ||
    token === '모성' ||
    token === '과보호' ||
    /^온화/.test(token)
  ) {
    return palette.np;
  }
  if (
    token === '생각과 조율' ||
    token === '차분한 판단' ||
    token === '조율' ||
    token === '정리' ||
    token === '중심' ||
    token === '논리' ||
    token === '효율' ||
    token === '의사결정' ||
    token === '판단'
  ) {
    return palette.a;
  }
  if (
    token === '감정과 놀이' ||
    token === '표현과 즐거움' ||
    token === '창의' ||
    token === '즐거움' ||
    token === '표현' ||
    token === '자발' ||
    token === '창조' ||
    token === '즐거' ||
    token === '활력' ||
    token === '즉흥' ||
    token === '충동' ||
    token === '쾌락'
  ) {
    return palette.fc;
  }
  if (
    token === '맞추기와 양보' ||
    token === '맞추기가 표현' ||
    token === '맞추기' ||
    token === '양보' ||
    token === '속마음' ||
    token === '협력' ||
    token === '맞춤' ||
    token === '순응' ||
    token === '타협' ||
    token === '협조' ||
    token === '눈치' ||
    token === '맞추'
  ) {
    return palette.ac;
  }
  if (
    token === '차갑게' ||
    token === '단단한 말투' ||
    /^비판적/.test(token) ||
    token === '경직' ||
    token === '엄격' ||
    token === '독단' ||
    token === '위축' ||
    token === '소진' ||
    token === '분노' ||
    token === '과민' ||
    token === '통제' ||
    token === '스트레스' ||
    token === '극단' ||
    token === '무감정' ||
    token === '기계적' ||
    token === '보일'
  ) {
    return palette.high;
  }
  if (token === '에너지' || token === '관심사' || token === '태도' || token === '관심사와 태도') {
    return EGO_OK_REPORT_ACCENT.stage;
  }
  if (
    token === '풍부' ||
    token === '분명하게' ||
    token === '살아' ||
    token === '드러납니다' ||
    token === '또렷' ||
    token === '가깝습니다' ||
    token === '보입니다' ||
    token === '안정감' ||
    token === '균형'
  ) {
    return palette.ok;
  }
  if (token === '이고그램' || token === '곡선') return EGO_OK_REPORT_ACCENT.stage;
  if (token === '복합형' || /^[VNMAWM]형$/.test(token)) return EGO_OK_REPORT_ACCENT.positive;
  if (token === '드러남' || token === '나타날' || token === '나타납니다' || token === '경향' || token === '면이' || token === '모습') {
    return EGO_OK_REPORT_ACCENT.stage;
  }
  if (token === '함께') return EGO_OK_REPORT_ACCENT.positive;
  if (token === '이번 검사') return EGO_OK_REPORT_ACCENT.stage;
  if (token === '유연성' || token === '자존감') return EGO_OK_REPORT_ACCENT.positive;
  return undefined;
}

export function TraitOverviewKeyText({ text }: { text: string }) {
  const palette = PLUS243_KEY_TONE_DARK;
  const prose = normalizeReportProse(text).replace(/\n+/g, ' ');
  return (
    <>
      {renderReportTextWithAccentCap(prose, TRAIT_OVERVIEW_KEY_TOKEN, (token) => traitOverviewKeyTone(token, palette), {
        keyPrefix: 'tv',
        maxPerSentence: 5,
      })}
    </>
  );
}

/** 상담 필수 주제 — 타이틀·근거 줄·본문 각각 최소 토큰만 은은하게 강조 */
const TOPIC_TITLE_TOKEN =
  /(다섯 자아를 한 단계씩 키우기|부족한 에너지를 먼저 키우기|권장 구간을 유지하며 원하는 특성만 맞추기|한 단계 내리기|한 단계 올리기|먼저 키우기|조율하기|균형|부정성\((?:CP|NP|A|FC|AC)\) 주의|규칙·책임\(CP\)|돌봄·격려\(NP\)|생각·판단\(A\)|표현·즐거움\(FC\)|배려·맞춤\(AC\)|규칙·책임|돌봄·격려|생각·판단|표현·즐거움|배려·맞춤|성인 자아\(A\))/g;

const TOPIC_LABEL_TOKEN =
  /(CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|[0-9]+단계|[0-9]+%|부정|매우 낮음|부족|과잉|권장|경미 주의|강한 주의|고강도 주의|즉시 개입|주의)/g;

const TOPIC_BODY_TOKEN = /(「[^」]+」|한 단계|부족|과잉|매우 낮음|권장|유지|급선무)/g;

const TOPIC_TRAIT_MUTED: Plus243KeyPalette = plus243KeyAccentPaletteDark();

const TOPIC_ACTION_COLOR = EGO_OK_REPORT_ACCENT.positive;

const TOPIC_ACTION_PHRASE =
  /^(다섯 자아를 한 단계씩 키우기|부족한 에너지를 먼저 키우기|한 단계 내리기|한 단계 올리기|먼저 키우기|조율하기|균형)$/;

function plus243TopicTitleTone(token: string): string | undefined {
  if (TOPIC_ACTION_PHRASE.test(token)) return TOPIC_ACTION_COLOR;
  if (token.startsWith('성인 자아')) return TOPIC_TRAIT_MUTED.a;
  return plus243KeyTone(token, TOPIC_TRAIT_MUTED);
}

function plus243TopicLabelTone(token: string): string | undefined {
  if (token === '부족' || token === '매우 낮음') return TOPIC_TRAIT_MUTED.low;
  if (token === '과잉') return TOPIC_TRAIT_MUTED.high;
  if (token === '권장') return TOPIC_TRAIT_MUTED.ok;
  if (token === '부정' || /^\d+%$/.test(token)) return TOPIC_TRAIT_MUTED.high;
  if (token === '경미 주의' || token === '주의') return TOPIC_TRAIT_MUTED.stage;
  if (token === '강한 주의' || token === '고강도 주의' || token === '즉시 개입') return TOPIC_TRAIT_MUTED.high;
  if (/^[0-9]+단계$/.test(token)) return TOPIC_TRAIT_MUTED.stage;
  return plus243KeyTone(token, TOPIC_TRAIT_MUTED);
}

function plus243TopicBodyTone(token: string): string | undefined {
  if (token.startsWith('「')) return undefined;
  return plus243KeyTone(token, TOPIC_TRAIT_MUTED);
}

function renderTopicSpans(
  text: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  quoteClass?: string,
) {
  if (quoteClass && text.startsWith('「')) {
    return (
      <span className={quoteClass}>
        {renderReportTextWithAccentCap(text, tokenRe, tone, { keyPrefix: 'tq' })}
      </span>
    );
  }
  return renderReportTextWithAccentCap(text, tokenRe, tone, { keyPrefix: 't' });
}

export function Plus243CounselTopicText({
  variant,
  text,
}: {
  variant: 'title' | 'label' | 'body';
  text: string;
}) {
  const quoteClass =
    'rounded bg-white/10 px-1 py-px text-slate-200 ring-1 ring-white/10';
  if (variant === 'title') {
    return <>{renderTopicSpans(text, TOPIC_TITLE_TOKEN, plus243TopicTitleTone)}</>;
  }
  if (variant === 'label') {
    return <>{renderTopicSpans(text, TOPIC_LABEL_TOKEN, plus243TopicLabelTone)}</>;
  }
  const withQuotes = text.split(/(「[^」]+」)/g);
  return (
    <>
      {withQuotes.map((chunk, index) =>
        chunk.startsWith('「') ? (
          <span key={`q-${index}`} className={quoteClass}>
            {chunk}
          </span>
        ) : chunk ? (
          <span key={`b-${index}`}>
            {renderTopicSpans(chunk, TOPIC_BODY_TOKEN, plus243TopicBodyTone)}
          </span>
        ) : null,
      )}
    </>
  );
}

/** 상담 문장 — 「질문」은 배지로, 나머지는 핵심 단어 색상 */
export function Plus243CounselText({
  text,
  onLight = false,
}: {
  text: string;
  onLight?: boolean;
}) {
  const quoteTone = onLight
    ? 'rounded-md bg-amber-100 px-1 py-0.5 text-amber-950 ring-1 ring-amber-200/80'
    : 'rounded-md bg-amber-400/15 px-1 py-0.5 text-amber-100 ring-1 ring-amber-300/25';
  const parts = text.split(/(「[^」]+」)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('「') ? (
          <span key={`q-${index}`} className={`mx-0.5 inline font-semibold ${quoteTone}`}>
            {part}
          </span>
        ) : part ? (
          <Plus243KeyText key={`t-${index}`} text={part} onLight={onLight} />
        ) : null,
      )}
    </>
  );
}

export { Pattern243PlusInline, Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';

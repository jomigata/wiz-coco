'use client';

import type { ReactNode } from 'react';
import CounselorListHoverTooltip from '@/components/counselor/CounselorListHoverTooltip';
import {
  Pattern243PlusCode,
  PLUS243_CODE_LETTER_GAP_CLASS,
  Plus243LetterStageGlyph,
  type Plus243ExponentSize,
} from '@/components/tests/egoOk/Plus243Display';
import {
  LABEL_PLAIN_243_PATTERN,
  LABEL_PLUS243_PATTERN,
  plus243PatternCodeLetterColor,
  rawScoreToPlus243Tier,
  type Pattern243Plus,
} from '@/lib/egogram243Plus';

/** 비교 도표 「표기 예」 — A B+ B B A− (AB+BBA−) */
const PLUS243_COMPARISON_TABLE_EXAMPLE_RAW_SCORES = [43, 34, 30, 30, 39] as const;

function Pattern243ComparisonTablePlusExample() {
  return (
    <span className={`inline-flex flex-nowrap items-baseline font-mono ${PLUS243_CODE_LETTER_GAP_CLASS}`}>
      {PLUS243_COMPARISON_TABLE_EXAMPLE_RAW_SCORES.map((raw, i) => (
        <Plus243LetterStageGlyph
          key={i}
          tier={rawScoreToPlus243Tier(raw)}
          exponentSize="sm"
          onLightPanel
          colorLetterByStage
        />
      ))}
    </span>
  );
}

const PATTERN243_TOOLTIP_HIGHLIGHT = {
  split: 'font-semibold text-violet-700',
  refine: 'font-semibold text-teal-700',
  nineStage: 'font-semibold text-sky-800',
} as const;

function Pattern243TooltipAbcGlyph({ letter }: { letter: 'A' | 'B' | 'C' }) {
  return (
    <span
      className="font-bold"
      style={{ color: plus243PatternCodeLetterColor(letter, true) }}
    >
      {letter}
    </span>
  );
}

function Pattern243TooltipAbcTriplet() {
  return (
    <span className="inline-flex items-baseline gap-px font-bold tracking-tight">
      <Pattern243TooltipAbcGlyph letter="A" />
      <Pattern243TooltipAbcGlyph letter="B" />
      <Pattern243TooltipAbcGlyph letter="C" />
    </span>
  );
}

export function Pattern243VsPlusTooltipBody() {
  return (
    <div className="space-y-2.5 text-left font-normal leading-relaxed text-slate-800">
      <ul className="list-disc space-y-1.5 pl-4 text-[13px] marker:text-slate-400">
        <li>
          <span className="font-semibold text-slate-900">{LABEL_PLAIN_243_PATTERN}</span>은{' '}
          <span className="font-medium">5개 자아</span>를 <span className="font-medium">3단계(A~C)</span>로
          구분한 패턴입니다.
        </li>
        <li>
          <span className="font-semibold text-slate-900">{LABEL_PLUS243_PATTERN}</span>은 같은{' '}
          <Pattern243TooltipAbcTriplet /> 구간을{' '}
          <span className={PATTERN243_TOOLTIP_HIGHLIGHT.split}>각각 3등분</span>하여 총{' '}
          <span className={PATTERN243_TOOLTIP_HIGHLIGHT.nineStage}>9단계(A⁺~C⁻)</span>로{' '}
          <span className={PATTERN243_TOOLTIP_HIGHLIGHT.refine}>세분화</span>한 패턴입니다.
        </li>
        <li>243+ 패턴의 9단계는, ABC 앞뒤에 − + 지수를 붙여 표시합니다.</li>
      </ul>
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50/80">
        <table className="w-full min-w-[240px] border-collapse text-[12px] leading-snug">
          <caption className="border-b border-slate-200 bg-white px-2 py-1.5 text-left font-semibold text-slate-900">
            비교 도표
          </caption>
          <thead>
            <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-700">
              <th className="px-2 py-1 text-left font-semibold">항목</th>
              <th className="px-2 py-1 text-left font-semibold">{LABEL_PLAIN_243_PATTERN}</th>
              <th className="px-2 py-1 text-left font-semibold">243+ 패턴</th>
            </tr>
          </thead>
          <tbody className="text-slate-800">
            <tr className="border-b border-slate-100">
              <th className="px-2 py-1.5 text-left font-medium text-slate-600">구간</th>
              <td className="px-2 py-1.5">3단계 → A.B.C</td>
              <td className="px-2 py-1.5">
                <Pattern243TooltipAbcTriplet />{' '}
                <span className={PATTERN243_TOOLTIP_HIGHLIGHT.split}>각 3등분</span>
                {' → '}
                <span className={PATTERN243_TOOLTIP_HIGHLIGHT.nineStage}>9단계</span>
              </td>
            </tr>
            <tr className="border-b border-slate-100">
              <th className="px-2 py-1.5 text-left font-medium text-slate-600">단계 수</th>
              <td className="px-2 py-1.5">3단계 (A~C)</td>
              <td className="px-2 py-1.5">
                <span className={PATTERN243_TOOLTIP_HIGHLIGHT.nineStage}>9단계</span> (A⁺~C⁻)
              </td>
            </tr>
            <tr>
              <th className="px-2 py-1.5 text-left font-medium text-slate-600">표기 예</th>
              <td className="px-2 py-1.5 font-mono">ABBBA</td>
              <td className="px-2 py-1.5">
                <Pattern243ComparisonTablePlusExample />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function pattern243HoverRingClass(theme: 'dark' | 'light'): string {
  return theme === 'dark'
    ? 'hover:ring-white/20 focus-within:ring-white/25'
    : 'hover:ring-slate-400/30 focus-within:ring-slate-500/35';
}

/** 그래프 하단 범례 블록 전체 — 마우스 오버 말풍선 */
export function Pattern243GraphLegendHoverShell({
  theme,
  children,
  className = '',
}: {
  theme: 'dark' | 'light';
  children: ReactNode;
  className?: string;
}) {
  return (
    <CounselorListHoverTooltip
      enabled
      placement="top"
      align="start"
      wrapperClassName={`block w-full cursor-help rounded-lg ring-1 ring-transparent transition-[box-shadow,ring-color] ${pattern243HoverRingClass(theme)} ${className}`}
      tooltipClassName="max-w-[min(22rem,calc(100vw-2rem))] px-3 py-2.5 shadow-xl"
      content={<Pattern243VsPlusTooltipBody />}
    >
      {children}
    </CounselorListHoverTooltip>
  );
}

function Pattern243VsPlusHoverBubble({
  theme,
  children,
  className = '',
}: {
  theme: 'dark' | 'light';
  children: ReactNode;
  className?: string;
}) {
  return (
    <CounselorListHoverTooltip
      enabled
      placement="bottom"
      align="start"
      wrapperClassName={`inline-flex cursor-help items-baseline gap-x-1 rounded-md ring-1 ring-transparent transition-[box-shadow,ring-color] ${pattern243HoverRingClass(theme)} ${className}`}
      tooltipClassName="max-w-[min(22rem,calc(100vw-2rem))] px-3 py-2.5 shadow-lg"
      content={<Pattern243VsPlusTooltipBody />}
    >
      {children}
    </CounselorListHoverTooltip>
  );
}

/** 243+ 뒤 괄호 표기 — 예: (243패턴 : ABBAC) */
export function formatPlain243PatternCaption(patternCode: string): string {
  const code = patternCode.trim();
  if (!code) return '';
  return `${LABEL_PLAIN_243_PATTERN} : ${code}`;
}

/** 243+ 코드 뒤 괄호 — (243패턴 : ABBBA) */
export function Plain243PatternCaption({
  patternCode,
  theme = 'dark',
  size = 'md',
  variant = 'plain',
}: {
  patternCode: string;
  theme?: 'dark' | 'light';
  /** md: 범례·요약 | lg: 강조 행 */
  size?: 'md' | 'lg';
  /** plain: 243패턴 : ABBBA | parens: (243패턴 : ABBBA) */
  variant?: 'plain' | 'parens';
}) {
  const trimmed = patternCode.trim();
  if (!trimmed) return null;
  const label = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const shell =
    size === 'lg'
      ? `text-base font-semibold sm:text-lg ${label}`
      : `text-sm font-semibold sm:text-base ${label}`;
  const glyph = size === 'lg' ? 'text-base font-bold sm:text-lg' : 'text-sm font-bold sm:text-base';
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-0.5 font-mono tracking-wide ${shell}`}>
      {variant === 'parens' ? <span>(</span> : null}
      <span>{LABEL_PLAIN_243_PATTERN} :</span>
      <Pattern243PlainCodeGlyphs code={trimmed} onLight={theme === 'light'} letterClassName={glyph} />
      {variant === 'parens' ? <span>)</span> : null}
    </span>
  );
}

/** 243패턴 : ABBBA * 243+ (플러스) 패턴 : AB+ABA */
export function Pattern243ThenPlusRow({
  plus,
  patternCode,
  theme = 'dark',
  exponentSize = 'lg',
  letterClassName,
  gapClassName,
  exponentOnDarkPanel,
  plusCodeWrapClassName,
  plusLetterClassName,
  plusCodeClassName,
  letterAlign,
  labelClassName,
  separator = '*',
}: {
  plus: Pattern243Plus;
  patternCode: string;
  theme?: 'dark' | 'light';
  exponentSize?: Plus243ExponentSize;
  letterClassName?: string;
  gapClassName?: string;
  exponentOnDarkPanel?: boolean;
  plusCodeWrapClassName?: string;
  plusLetterClassName?: string;
  plusCodeClassName?: string;
  letterAlign?: 'baseline' | 'center';
  labelClassName?: string;
  separator?: string;
}) {
  const trimmed = patternCode.trim();
  const labelTone =
    labelClassName ??
    (theme === 'dark'
      ? 'text-[13px] font-medium leading-relaxed text-slate-100'
      : 'text-[13px] font-medium leading-relaxed text-slate-800');
  const colon = theme === 'dark' ? 'text-slate-400' : 'text-slate-400';
  const sepTone = theme === 'dark' ? 'text-slate-500' : 'text-slate-400';
  const letter =
    letterClassName ??
    plusLetterClassName ??
    (theme === 'dark' ? 'text-3xl font-black sm:text-4xl' : 'text-xl font-extrabold text-violet-900');

  const plusGlyphs = (
    <Pattern243PlusCode
      plus={plus}
      className={plusCodeClassName}
      gapClassName={gapClassName}
      exponentSize={exponentSize}
      colorLetterByStage
      letterClassName={plusLetterClassName ?? letter}
      exponentOnDarkPanel={exponentOnDarkPanel ?? theme === 'dark'}
      letterAlign={letterAlign}
    />
  );

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      {trimmed ? <Plain243PatternCaption patternCode={trimmed} theme={theme} size="md" variant="plain" /> : null}
      {trimmed ? (
        <span className={`px-0.5 text-sm font-semibold ${sepTone}`} aria-hidden>
          {separator}
        </span>
      ) : null}
      <span className={labelTone}>{LABEL_PLUS243_PATTERN}</span>
      <span className={colon}>:</span>
      {plusCodeWrapClassName ? <span className={plusCodeWrapClassName}>{plusGlyphs}</span> : plusGlyphs}
    </span>
  );
}

export function Pattern243PlusLead({
  plus,
  patternCode,
  theme = 'dark',
  exponentSize = 'lg',
  letterClassName,
  gapClassName,
  plainClassName,
  emphasizePatternCaption = false,
  exponentOnDarkPanel,
}: {
  plus: Pattern243Plus;
  patternCode: string;
  theme?: 'dark' | 'light';
  exponentSize?: Plus243ExponentSize;
  letterClassName?: string;
  gapClassName?: string;
  plainClassName?: string;
  /** 괄호 안 243 패턴 코드를 크게·눈에 띄게 (전체적인 성격특성 등) */
  emphasizePatternCaption?: boolean;
  exponentOnDarkPanel?: boolean;
}) {
  const letter =
    letterClassName ??
    (theme === 'dark' ? 'text-3xl font-black sm:text-4xl' : 'text-xl font-extrabold text-violet-900');
  const captionSize = emphasizePatternCaption ? 'lg' : 'md';

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      {patternCode.trim() ? (
        plainClassName ? (
          <span className={plainClassName}>{formatPlain243PatternCaption(patternCode)}</span>
        ) : (
          <Plain243PatternCaption
            patternCode={patternCode}
            theme={theme}
            size={captionSize}
            variant="plain"
          />
        )
      ) : null}
      {patternCode.trim() ? (
        <span
          className={`px-0.5 text-sm font-semibold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}
          aria-hidden
        >
          *
        </span>
      ) : null}
      <Pattern243VsPlusHoverBubble theme={theme}>
        <span
          className={
            theme === 'dark'
              ? 'text-xs font-semibold text-slate-300 sm:text-sm'
              : 'text-xs font-semibold text-slate-700 sm:text-sm'
          }
        >
          {LABEL_PLUS243_PATTERN}
        </span>
        <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}>:</span>
        <Pattern243PlusCode
          plus={plus}
          gapClassName={gapClassName}
          exponentSize={exponentSize}
          colorLetterByStage
          letterClassName={letter}
          exponentOnDarkPanel={exponentOnDarkPanel ?? theme === 'dark'}
        />
      </Pattern243VsPlusHoverBubble>
    </span>
  );
}

export function Pattern243PlainCodeGlyphs({
  code,
  onLight = false,
  letterClassName = 'font-mono font-bold leading-none',
}: {
  code: string;
  onLight?: boolean;
  letterClassName?: string;
}) {
  const trimmed = code.trim();
  if (!trimmed) return null;
  return (
    <span
      className={`inline-flex flex-nowrap items-baseline tracking-[0.07em] ${PLUS243_CODE_LETTER_GAP_CLASS}`}
      aria-label={`243패턴 ${trimmed}`}
    >
      {trimmed.split('').map((ch, index) => (
        <span
          key={`${ch}-${index}`}
          className={letterClassName}
          style={{ color: plus243PatternCodeLetterColor(ch, onLight) }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

/** 종합 해석 — 243+ · 인생태도 메트릭 가로 프레임 */
export const TRAIT_OVERVIEW_METRIC_FRAME =
  'min-w-0 flex-1 rounded-lg border border-white/20 bg-white/[0.06] px-2.5 py-2 ring-1 ring-white/12';

/** 전체적인 성격특성 — 좌측 라벨(243+ 패턴 · 인생태도), 자기긍정 행과 동일 크기 */
export const TRAIT_OVERVIEW_METRIC_TITLE =
  'shrink-0 whitespace-nowrap text-xs font-semibold leading-snug text-slate-100 sm:self-center sm:text-[13px]';

/** 탭 1 전체적인 성격특성 — 243+ (플러스) 패턴만 */
export function Pattern243TraitOverviewStrip({ plus }: { plus: Pattern243Plus }) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 sm:flex-row sm:items-stretch sm:gap-2">
      <span className={TRAIT_OVERVIEW_METRIC_TITLE}>{LABEL_PLUS243_PATTERN}</span>
      <div
        className={`${TRAIT_OVERVIEW_METRIC_FRAME} flex min-h-[2.5rem] items-center justify-center`}
      >
        <Pattern243PlusCode
          plus={plus}
          exponentSize="md"
          colorLetterByStage
          exponentOnDarkPanel
          letterClassName="text-2xl font-black leading-none sm:text-3xl"
        />
      </div>
    </div>
  );
}

/** 접두 + 243+ (주) + 작은 243 패턴(단색·뒤) */
export function Pattern243PlusInline({
  plus,
  patternCode = '',
  prefix = '243+',
  className,
  theme = 'light',
}: {
  plus: Pattern243Plus;
  patternCode?: string;
  prefix?: string;
  className?: string;
  theme?: 'dark' | 'light';
}) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-1.5 ${className ?? ''}`}>
      {prefix ? (
        <span
          className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}
        >
          {prefix}
        </span>
      ) : null}
      <Pattern243PlusLead
        plus={plus}
        patternCode={patternCode}
        theme={theme}
        exponentSize={theme === 'dark' ? 'md' : 'sm'}
        letterClassName={
          theme === 'dark' ? 'text-base font-bold text-slate-100 sm:text-lg' : 'text-sm font-bold text-violet-900'
        }
      />
    </span>
  );
}
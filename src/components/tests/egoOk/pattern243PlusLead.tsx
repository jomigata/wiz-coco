'use client';

import {
  Pattern243PlusCode,
  PLUS243_CODE_LETTER_GAP_CLASS,
  type Plus243ExponentSize,
} from '@/components/tests/egoOk/Plus243Display';
import {
  EGO_SCALE_PATTERN_ORDER,
  LABEL_PLUS243_PATTERN,
  plus243PatternCodeLetterColor,
  type Pattern243Plus,
} from '@/lib/egogram243Plus';
import { Plus243LetterStageGlyph, type Plus243ExponentSize } from '@/components/tests/egoOk/Plus243Display';

/** 243+ 뒤 괄호 표기 — 예: (243패턴 : ABBAC) */
export function formatPlain243PatternCaption(patternCode: string): string {
  const code = patternCode.trim();
  if (!code) return '';
  return `(243패턴 : ${code})`;
}

/** 243+ 코드 뒤 괄호 — (243패턴 : ABBBA) */
export function Plain243PatternCaption({
  patternCode,
  theme = 'dark',
  size = 'md',
}: {
  patternCode: string;
  theme?: 'dark' | 'light';
  /** md: 범례·요약 | lg: 강조 행 */
  size?: 'md' | 'lg';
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
      <span>(243패턴 :</span>
      <Pattern243PlainCodeGlyphs code={trimmed} onLight={theme === 'light'} letterClassName={glyph} />
      <span>)</span>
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
  const plain =
    plainClassName ??
    (theme === 'dark'
      ? 'text-sm font-mono font-semibold tracking-wide text-slate-400 sm:text-base'
      : 'text-sm font-mono font-semibold tracking-wide text-slate-600 sm:text-base');

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <Pattern243PlusCode
        plus={plus}
        gapClassName={gapClassName}
        exponentSize={exponentSize}
        colorLetterByStage
        letterClassName={letter}
        exponentOnDarkPanel={exponentOnDarkPanel ?? theme === 'dark'}
      />
      {patternCode ? (
        emphasizePatternCaption ? (
          <Plain243PatternCaption patternCode={patternCode} theme={theme} size="lg" />
        ) : plainClassName ? (
          <span className={plain}>{formatPlain243PatternCaption(patternCode)}</span>
        ) : (
          <Plain243PatternCaption patternCode={patternCode} theme={theme} size="md" />
        )
      ) : null}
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

/** 243패턴(A/B/C) — 세로 한 글자씩 */
export function Pattern243PlainCodeVertical({
  code,
  onLight = false,
  letterClassName = 'font-mono text-sm font-bold leading-none sm:text-base',
}: {
  code: string;
  onLight?: boolean;
  letterClassName?: string;
}) {
  const trimmed = code.trim();
  if (!trimmed) return null;
  return (
    <span className="inline-flex flex-col items-center gap-0.5" aria-label={`243패턴 ${trimmed}`}>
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

/** 243+ (플러스) 패턴 — CP→AC 세로 한 글자씩 */
export function Pattern243PlusCodeVertical({
  plus,
  theme = 'dark',
  exponentSize = 'sm',
  letterClassName = 'text-sm font-bold leading-none sm:text-base',
}: {
  plus: Pattern243Plus;
  theme?: 'dark' | 'light';
  exponentSize?: Plus243ExponentSize;
  letterClassName?: string;
}) {
  const onLight = theme === 'light';
  return (
    <span className="inline-flex flex-col items-center gap-0.5" aria-label={`243+ 패턴 ${plus.codeLabel}`}>
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <Plus243LetterStageGlyph
          key={id}
          tier={plus.byScale[id].tier}
          exponentSize={exponentSize}
          colorLetterByStage
          letterClassName={letterClassName}
          exponentOnDarkPanel={!onLight}
          onLightPanel={onLight}
          letterAlign="center"
        />
      ))}
    </span>
  );
}

/** KTAA 범례 — 243패턴 · 243+ 플러스 패턴 세로 표기 */
export function Pattern243LegendVerticalStack({
  patternCode,
  plus,
  theme = 'dark',
}: {
  patternCode: string;
  plus?: Pattern243Plus;
  theme?: 'dark' | 'light';
}) {
  const dark = theme === 'dark';
  const title = dark
    ? 'text-[13px] font-medium leading-snug text-slate-100'
    : 'text-[13px] font-medium leading-snug text-slate-800';
  const colon = dark ? 'text-slate-400' : 'text-slate-500';
  const dash = dark ? 'text-[13px] font-bold text-slate-400' : 'text-[13px] font-bold text-slate-500';
  const plainCode = patternCode.trim();

  return (
    <div className="flex flex-col gap-3">
      {plainCode ? (
        <div className="flex items-start gap-2">
          <span className={`shrink-0 ${title}`}>243패턴 :</span>
          <Pattern243PlainCodeVertical code={plainCode} onLight={!dark} />
        </div>
      ) : null}
      {plus ? (
        <div className="flex items-start gap-2">
          <span className={`mt-0.5 shrink-0 ${dash}`} aria-hidden>
            -
          </span>
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            <span className={title}>{LABEL_PLUS243_PATTERN}</span>
            <span className={colon}>:</span>
            <Pattern243PlusCodeVertical plus={plus} theme={theme} exponentSize="sm" />
          </div>
        </div>
      ) : null}
    </div>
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
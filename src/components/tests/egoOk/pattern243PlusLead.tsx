'use client';

import {
  Pattern243PlusCode,
  PLUS243_CODE_LETTER_GAP_CLASS,
  type Plus243ExponentSize,
} from '@/components/tests/egoOk/Plus243Display';
import {
  LABEL_PLUS243_PATTERN,
  plus243PatternCodeLetterColor,
  type Pattern243Plus,
} from '@/lib/egogram243Plus';

/** 243+ 뒤 괄호 표기 — 예: (243패턴 : ABBAC) */
export function formatPlain243PatternCaption(patternCode: string): string {
  const code = patternCode.trim();
  if (!code) return '';
  return `(243패턴 : ${code})`;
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
      ? 'text-xs font-mono font-semibold tracking-wide text-slate-500'
      : 'text-[11px] font-mono font-semibold tracking-wide text-slate-500');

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
          <span className={`inline-flex flex-wrap items-baseline gap-x-0.5 font-mono tracking-wide ${plain}`}>
            <span className="text-slate-500">(243패턴 :</span>
            <span className="font-bold text-sky-200">{patternCode.trim()}</span>
            <span className="text-slate-500">)</span>
          </span>
        ) : (
          <span className={plain}>{formatPlain243PatternCaption(patternCode)}</span>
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

/** 탭 1 전체적인 성격특성 — 243+ 라벨·칩·243패턴(색상 코드) */
export function Pattern243TraitOverviewStrip({
  plus,
  patternCode,
}: {
  plus: Pattern243Plus;
  patternCode: string;
}) {
  const code = patternCode.trim();
  return (
    <div className="flex min-h-[4.25rem] w-full flex-wrap items-center gap-x-3 gap-y-2 sm:min-h-[4.5rem] sm:gap-x-4">
      <span className="shrink-0 text-xs font-medium leading-snug tracking-wide text-slate-100 sm:text-[13px]">
        {LABEL_PLUS243_PATTERN}
      </span>
      <span className="inline-flex min-h-[2.75rem] shrink-0 items-center justify-center rounded-md bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
        <Pattern243PlusCode
          plus={plus}
          exponentSize="lg"
          colorLetterByStage
          exponentOnDarkPanel
          letterClassName="text-4xl font-black leading-none sm:text-[2.75rem]"
        />
      </span>
      {code ? (
        <span className="inline-flex min-w-0 flex-wrap items-baseline gap-x-1 gap-y-0.5 text-sm sm:text-[13px]">
          <span className="font-medium text-slate-100">243패턴</span>
          <span className="text-slate-400" aria-hidden>
            :
          </span>
          <Pattern243PlainCodeGlyphs code={code} letterClassName="text-sm font-bold sm:text-base" />
        </span>
      ) : null}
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
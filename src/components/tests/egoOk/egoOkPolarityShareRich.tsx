import type { ReactNode } from 'react';
import {
  egogramPolarityBandChipCopy,
  EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT,
  formatNegativePctGapFromRecommended,
  negativeBandTone,
  negativePctGapDisplayToneClass,
  negativePctGapFromRecommended,
  type EgogramNegativeBand,
} from '@/lib/egoOkEgogramPolarity';

const POLE_PCT_COLOR = {
  긍정: '#5ec8e8',
  부정: '#ff6b7a',
} as const;

export type PolarityShareSegment =
  | { kind: 'text'; text: string }
  | { kind: 'share'; pole: '긍정' | '부정'; pct: number; raw: number };

const POLE_SHARE_RE = /(긍정|부정) (\d+)%\((\d+)점\)/g;

/** `부정 56%` 또는 `부정 56%(20점)` — %만 색, 점수는 선택 */
export function PolarityShareRich({
  pole,
  pct,
  raw,
  showScore = true,
  showLabel = true,
  pctClassName = '',
  scoreClassName = 'text-[0.82em] text-white',
}: {
  pole: '긍정' | '부정';
  pct: number;
  raw: number;
  /** 부정성 탭 등 — %만 표시 */
  showScore?: boolean;
  showLabel?: boolean;
  pctClassName?: string;
  scoreClassName?: string;
}) {
  return (
    <>
      {showLabel ? (
        <>
          {pole}{' '}
        </>
      ) : null}
      <span
        className={`tabular-nums font-bold ${pctClassName}`.trim()}
        style={{ color: POLE_PCT_COLOR[pole] }}
      >
        {pct}%
      </span>
      {showScore ? (
        <span className={`tabular-nums align-baseline ${scoreClassName}`.trim()}>({raw}점)</span>
      ) : null}
    </>
  );
}

/** 부정성 탭 자아 헤더 — 부정 % · 권장 구간 · 대비 차이 */
export function PolarityShareMetricChips({
  negativePct,
  negativeBand,
  compact = false,
}: {
  negativePct: number;
  negativeBand: EgogramNegativeBand;
  compact?: boolean;
}) {
  const gap = negativePctGapFromRecommended(negativePct);
  const diffLabel = formatNegativePctGapFromRecommended(negativePct);
  const gapTone = negativePctGapDisplayToneClass(gap);
  const bandCopy = egogramPolarityBandChipCopy(negativeBand);
  const bandTextTone = negativeBandTone(negativeBand).split(' ')[0] ?? 'text-slate-200';
  const pad = compact ? 'px-2 py-0.5' : 'px-2.5 py-1';
  const pctSize = compact ? 'text-base' : 'text-lg';
  const recommendedText = compact ? 'text-[10px]' : 'text-[10px] sm:text-[11px]';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? 'mt-1.5' : 'mt-2'}`}>
      <span
        className={`inline-flex items-baseline gap-1.5 rounded-lg bg-rose-500/12 ring-1 ring-rose-400/35 ${pad}`}
      >
        <span className="text-xs font-semibold text-rose-200/90">부정</span>
        <PolarityShareRich
          pole="부정"
          pct={negativePct}
          raw={0}
          showLabel={false}
          showScore={false}
          pctClassName={pctSize}
        />
      </span>
      <span
        className={`inline-flex items-baseline gap-1 rounded-lg bg-white/[0.05] ring-1 ring-white/12 ${pad}`}
      >
        <span className={`font-medium text-white/90 ${recommendedText}`}>권장구간</span>
        <span className={`tabular-nums font-semibold text-white ${recommendedText}`}>
          {EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT}%
        </span>
      </span>
      <span
        className={`inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0 rounded-md bg-white/[0.06] ring-1 ring-white/10 ${pad}`}
      >
        <span className="text-xs font-semibold tracking-tight text-slate-100">차이</span>
        <span className={`text-sm font-bold tabular-nums ${gapTone}`}>{diffLabel}</span>
        <span
          aria-hidden
          className={`shrink-0 px-0.5 font-bold leading-none text-slate-300 ${
            compact ? 'text-sm' : 'text-base'
          }`}
        >
          →
        </span>
        <span className={`text-sm font-semibold ${bandTextTone}`}>{bandCopy.label}</span>
      </span>
    </div>
  );
}

export function splitTextWithPolarityShares(text: string): PolarityShareSegment[] {
  const out: PolarityShareSegment[] = [];
  let last = 0;
  const re = new RegExp(POLE_SHARE_RE.source, 'g');
  let match = re.exec(text);
  while (match) {
    const index = match.index;
    if (index > last) {
      out.push({ kind: 'text', text: text.slice(last, index) });
    }
    out.push({
      kind: 'share',
      pole: match[1] as '긍정' | '부정',
      pct: Number(match[2]),
      raw: Number(match[3]),
    });
    last = index + match[0].length;
    match = re.exec(text);
  }
  if (last < text.length) {
    out.push({ kind: 'text', text: text.slice(last) });
  }
  return out.length ? out : [{ kind: 'text', text }];
}

export function renderTextWithPolarityShares(
  text: string,
  renderPlain: (chunk: string, key: string) => ReactNode,
  options?: { showScore?: boolean },
): ReactNode[] {
  const showScore = options?.showScore ?? true;
  return splitTextWithPolarityShares(text).map((seg, index) => {
    if (seg.kind === 'share') {
      return (
        <PolarityShareRich
          key={`share-${index}`}
          pole={seg.pole}
          pct={seg.pct}
          raw={seg.raw}
          showScore={showScore}
        />
      );
    }
    return renderPlain(seg.text, `plain-${index}`);
  });
}
import type { ReactNode } from 'react';
import { EgoOkGapBandColonSeparator } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import {
  egogramPolarityBandChipCopy,
  EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT,
  EGOGRAM_POLARITY_INTERPRETATION_RULES,
  formatNegativePctGapFromRecommended,
  negativeBandTone,
  negativePctGapDisplayToneClass,
  negativePctGapFromRecommended,
  type EgogramNegativeBand,
} from '@/lib/egoOkEgogramPolarity';

const POLARITY_BAND_LABEL_TO_BAND = Object.fromEntries(
  EGOGRAM_POLARITY_INTERPRETATION_RULES.map((rule) => [rule.label, rule.band]),
) as Record<string, EgogramNegativeBand>;

/** 구간 라벨 — 앞뒤 공백 1칸 + `'…'` (formatPolarityCounselQuotedBandLabel) */
const SINGLE_QUOTED_BAND_RE = / ('([^']+)') /g;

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

const POLARITY_METRIC_SEP = 'mx-1.5 shrink-0 text-slate-600/90 select-none';

/** CP~AC 자아 탭(ScaleGraphSideCard)과 동일 톤 */
function polarityMetricStripShell(_band: EgogramNegativeBand): string {
  return 'flex w-full flex-wrap items-center gap-y-1 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2';
}

/** 부정성 탭 — 한 줄 지표 스트립 (칩 대신) */
export function PolarityEgoAnalysisMetricStrip({
  negativePct,
  negativeBand,
  compact = false,
  verdictSlot,
  actionsEnd,
}: {
  negativePct: number;
  negativeBand: EgogramNegativeBand;
  compact?: boolean;
  /** 구간 라벨 뒤 — 별 등 */
  verdictSlot?: ReactNode;
  /** 상세보기·행 인쇄 등 — 스트립 최우측 */
  actionsEnd?: ReactNode;
}) {
  const gap = negativePctGapFromRecommended(negativePct);
  const diffLabel = formatNegativePctGapFromRecommended(negativePct);
  const gapTone = negativePctGapDisplayToneClass(gap);
  const bandCopy = egogramPolarityBandChipCopy(negativeBand);
  const bandTextTone = negativeBandTone(negativeBand).split(' ')[0] ?? 'text-slate-200';
  const body = compact ? 'text-xs leading-snug' : 'text-sm leading-snug';
  const negPctSize = compact ? 'text-base' : 'text-lg';

  return (
    <div className={`${polarityMetricStripShell(negativeBand)} ${body}`}>
      <span className="inline-flex items-baseline whitespace-nowrap">
        <span className="text-slate-400">부정</span>
        <span className={`ml-1 font-semibold tabular-nums ${negPctSize}`} style={{ color: POLE_PCT_COLOR.부정 }}>
          {negativePct}%
        </span>
      </span>
      <span className={POLARITY_METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="whitespace-nowrap text-[11px] text-white/70">
        권장 <span className="tabular-nums">{EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT}%</span>
      </span>
      <span className={POLARITY_METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-300">차이</span>
        <span className={`ml-1 font-semibold tabular-nums ${gapTone}`}>{diffLabel}</span>
        <EgoOkGapBandColonSeparator />
        <span className={`text-xs font-medium sm:text-[13px] ${bandTextTone}`}>{bandCopy.label}</span>
        {verdictSlot ? <span className="ml-1.5 inline-flex items-center">{verdictSlot}</span> : null}
      </span>
      {actionsEnd ? (
        <span className="ml-auto inline-flex shrink-0 items-center justify-end gap-2 pl-2">{actionsEnd}</span>
      ) : null}
    </div>
  );
}

/** @deprecated 칩 레이아웃 — PolarityEgoAnalysisMetricStrip 사용 */
export function PolarityShareMetricChips(props: {
  negativePct: number;
  negativeBand: EgogramNegativeBand;
  compact?: boolean;
}) {
  return <PolarityEgoAnalysisMetricStrip {...props} />;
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

function renderPlainWithBandQuoteHighlights(
  text: string,
  keyPrefix: string,
  renderPlain: (chunk: string, key: string) => ReactNode,
): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let part = 0;
  const re = new RegExp(SINGLE_QUOTED_BAND_RE.source, 'g');
  let match = re.exec(text);
  while (match) {
    const index = match.index;
    if (index > last) {
      out.push(renderPlain(text.slice(last, index), `${keyPrefix}-t${part++}`));
    }
    const label = match[2] ?? '';
    const band = POLARITY_BAND_LABEL_TO_BAND[label];
    const toneClass = band ? (negativeBandTone(band).split(' ')[0] ?? 'text-slate-200') : '';
    const quotedWithSpaces = match[0];
    out.push(
      band ? (
        <span key={`${keyPrefix}-q${part++}`} className={`font-semibold ${toneClass}`}>
          {quotedWithSpaces}
        </span>
      ) : (
        renderPlain(quotedWithSpaces, `${keyPrefix}-q${part++}`)
      ),
    );
    last = index + quotedWithSpaces.length;
    match = re.exec(text);
  }
  if (last < text.length) {
    out.push(renderPlain(text.slice(last), `${keyPrefix}-t${part++}`));
  }
  return out.length ? out : [renderPlain(text, `${keyPrefix}-t0`)];
}

export function renderTextWithPolarityShares(
  text: string,
  renderPlain: (chunk: string, key: string) => ReactNode,
  options?: { showScore?: boolean; highlightBandQuotes?: boolean },
): ReactNode[] {
  const showScore = options?.showScore ?? true;
  const highlightBandQuotes = options?.highlightBandQuotes ?? false;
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
    if (highlightBandQuotes) {
      return (
        <span key={`plain-wrap-${index}`}>
          {renderPlainWithBandQuoteHighlights(seg.text, `plain-${index}`, renderPlain)}
        </span>
      );
    }
    return renderPlain(seg.text, `plain-${index}`);
  });
}
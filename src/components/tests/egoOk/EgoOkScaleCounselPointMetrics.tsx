'use client';

import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { PolarityShareMetricChips } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import {
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  type InnerMindAnalysisRow,
  type InnerMindGapBand,
} from '@/lib/egoOkInnerMind';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const INNER_MIND_METRIC_SEP = 'mx-2 shrink-0 font-bold leading-none text-slate-400/90 select-none';

function innerMindMetricStripShell(band: InnerMindGapBand): string {
  const base = 'inline-flex max-w-full flex-wrap items-center gap-y-0.5 rounded-md px-2.5 py-1.5 ring-1';
  if (band === 'aligned') return `${base} bg-emerald-950/25 ring-emerald-400/30`;
  if (band === 'mild') return `${base} bg-sky-950/30 ring-sky-400/28`;
  if (band === 'notice') return `${base} bg-amber-950/22 ring-amber-400/32`;
  return `${base} bg-rose-950/28 ring-rose-400/35`;
}

function innerMindBandVerdictChip(band: InnerMindGapBand): string {
  const base = 'rounded-md px-2 py-0.5 text-xs font-bold leading-snug ring-1 sm:text-[13px]';
  if (band === 'aligned') return `${base} bg-emerald-500/20 text-emerald-100 ring-emerald-300/40`;
  if (band === 'mild') return `${base} bg-sky-500/20 text-sky-100 ring-sky-300/40`;
  if (band === 'notice') return `${base} bg-amber-500/20 text-amber-50 ring-amber-300/45`;
  return `${base} bg-rose-500/20 text-rose-100 ring-rose-300/45`;
}

function CounselMetricDetailLink({
  onClick,
  compact,
}: {
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 self-center font-semibold text-sky-300 transition-colors hover:text-sky-200 ${
        compact ? 'text-xs' : 'text-sm'
      }`}
    >
      상세보기 →
    </button>
  );
}

function InnerMindCounselMetricStrip({
  row,
  compact = false,
}: {
  row: InnerMindAnalysisRow;
  compact?: boolean;
}) {
  const textSize = compact ? 'text-xs leading-snug' : 'text-sm leading-snug';
  return (
    <span className={`${innerMindMetricStripShell(row.band)} ${textSize}`}>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-100">겉({row.egoShort})</span>
        <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
      </span>
      <span className={INNER_MIND_METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-100">속({row.okShort})</span>
        <span className="ml-1 font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
      </span>
      <span className={INNER_MIND_METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
        <span className="text-slate-100">차이(</span>
        <InnerMindGapPctLabel
          okMinusEgo={row.okMinusEgo}
          gapPct={row.gapPct}
          tone="onDark"
          attachSignToValue
          className="inline-grid grid-cols-[1ch_auto] items-center gap-x-2"
          valueClassName={`font-semibold tabular-nums ${
            row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN ? 'text-rose-300' : 'text-emerald-300'
          }`}
        />
        <span className="text-slate-100">)</span>
      </span>
      <span className={INNER_MIND_METRIC_SEP} aria-hidden>
        ·
      </span>
      <span className={innerMindBandVerdictChip(row.band)}>{row.bandLabel}</span>
    </span>
  );
}

export function EgoOkScaleCounselPointMetrics({
  scaleId,
  scale,
  polarityRow,
  innerMindRow,
  compact = false,
}: {
  scaleId: EgoScaleId;
  scale: EgoOkScaleScore;
  polarityRow: EgogramPolarityRow;
  innerMindRow: InnerMindAnalysisRow | null;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  const gap = compact ? 'space-y-2' : 'space-y-2.5';

  return (
    <div className={gap}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <div className="min-w-0 flex-1 [&>div]:mt-0">
          <PolarityShareMetricChips
            compact={compact}
            positivePct={polarityRow.positivePct}
            negativePct={polarityRow.negativePct}
            positiveRaw={scale.positiveRaw}
            negativeRaw={scale.negativeRaw}
            negativeBand={polarityRow.band}
          />
        </div>
        {tabNav ? (
          <CounselMetricDetailLink
            compact={compact}
            onClick={() => tabNav.openAnalysisDetail('polarity', scaleId)}
          />
        ) : null}
      </div>
      {innerMindRow ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <div className="min-w-0 flex-1">
            <InnerMindCounselMetricStrip row={innerMindRow} compact={compact} />
          </div>
          {tabNav ? (
            <CounselMetricDetailLink
              compact={compact}
              onClick={() => tabNav.openAnalysisDetail('inner', scaleId)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
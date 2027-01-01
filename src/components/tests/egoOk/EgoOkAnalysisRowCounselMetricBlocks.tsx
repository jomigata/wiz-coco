'use client';

import type { ReactNode } from 'react';
import { InnerMindBidirectionalGapBar } from '@/components/tests/egoOk/InnerMindBidirectionalGapBar';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { PolarityEgoAnalysisMetricStrip } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import {
  EGO_OK_OVERVIEW_BAR_TRACK_BG,
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
  OVERVIEW_BAR_CHART_VALUE_COL_CLASS,
  OverviewBarPlot,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import { EgoOkScaleOrdinalBadge } from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import { PLUS243_EGO_ID_COLOR_ON_LIGHT } from '@/components/tests/egoOk/Plus243Display';
import {
  egogramPolarityBandChipCopy,
  egogramPolarityBandStarCount,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  innerMindBandTone,
  innerMindGapValueTextClass,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';

const INNER_MIND_PAIR_LINK_CLASS =
  'mx-1 inline-block align-middle text-[0.85em] font-normal text-violet-300/90';

const NEG_REF_PCT = 40;

function negativeBarClass(band: EgogramPolarityRow['band']): string {
  if (band === 'within40') return 'bg-emerald-500';
  if (band === '41-45' || band === '46-50') return 'bg-amber-500';
  if (band === '51-55') return 'bg-orange-500';
  return 'bg-rose-500';
}

function PolarityBandStarRating({ band, compact = false }: { band: EgogramPolarityRow['band']; compact?: boolean }) {
  const filled = egogramPolarityBandStarCount(band);
  const starSize = compact ? 'text-[11px]' : 'text-xs';
  const label = egogramPolarityBandChipCopy(band).label;
  const emptyFromLeft = 6 - filled;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-px ${starSize} leading-none`}
      title={label}
      aria-label={`해석 구간 ${label}, 별 ${filled}개`}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className={i >= emptyFromLeft ? 'text-amber-400/85' : 'text-slate-600/25'} aria-hidden>
          ★
        </span>
      ))}
    </span>
  );
}

function CounselMetricDetailLink({
  linkLabel,
  onClick,
  compact,
  className = '',
}: {
  linkLabel: string;
  onClick: () => void;
  compact?: boolean;
  className?: string;
}) {
  const size = compact ? 'text-xs' : 'text-sm';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-0.5 transition-colors ${size} hover:opacity-90 ${className}`}
      data-ego-ok-no-print
    >
      <span className="font-normal text-white">{linkLabel}</span>
      <EgoOkReportNavTriangle direction="right" />
    </button>
  );
}

function CounselAnalysisKindTitle({
  kind,
  egoId,
  compact,
}: {
  kind: 'polarity' | 'inner-mind';
  egoId: string;
  compact?: boolean;
}) {
  const label = kind === 'polarity' ? `부정성 분석 (${egoId})` : `속마음 분석 (${egoId})`;
  return (
    <p
      className={`font-semibold text-slate-200 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
      data-ego-ok-counsel-analysis-title
    >
      {label}
    </p>
  );
}

/** 인쇄 묶음·자율치료 preface — 자아 번호·쌍 + 겉/속·차이 두 줄 */
export function InnerMindAnalysisRowPrintHeaderBlock({
  row,
  index,
  compact = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  compact?: boolean;
}) {
  const bandTextTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const gapValueTone = innerMindGapValueTextClass(row.okMinusEgo, 'onDark');
  return (
    <div
      className={`${compact ? 'space-y-1.5' : 'space-y-2'}`}
      data-ego-ok-print-row-header-below-section
      data-ego-ok-print-keep-color
    >
      <p
        className={`font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
      >
        <span className="mr-2 inline-flex align-middle">
          <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
        </span>
        <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-slate-50">{row.egoShort}</span>
          <span className="font-normal text-slate-400">{row.egoLabel}</span>
        </span>
        <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
          ↔
        </span>
        <span className="font-normal text-slate-300">{row.okShort}</span>
      </p>
      <div
        className={`flex w-full flex-wrap items-center gap-y-0.5 rounded-lg border border-white/10 bg-black/15 px-2.5 py-2 ${compact ? 'text-xs leading-snug' : 'text-sm leading-snug'}`}
      >
        <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
          <span className="text-slate-400">겉({row.egoShort})</span>
          <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
        </span>
        <span className="mx-1.5 text-slate-500" aria-hidden>
          ·
        </span>
        <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
          <span className="text-slate-400">속({row.okShort})</span>
          <span className="ml-1 font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
        </span>
        <span className="mx-1.5 text-slate-500" aria-hidden>
          ·
        </span>
        <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
          <span className="text-slate-300">차이(</span>
          <InnerMindGapPctLabel
            okMinusEgo={row.okMinusEgo}
            gapPct={row.gapPct}
            tone="onDark"
            attachSignToValue
            className="inline-grid grid-cols-[1ch_auto] items-center gap-x-2"
            valueClassName={`font-semibold tabular-nums ${gapValueTone}`}
          />
          <span className="text-slate-300">)</span>
        </span>
        <span className={`ml-auto inline-flex shrink-0 pl-2 text-xs font-medium sm:text-[13px] ${bandTextTone}`}>
          {row.bandLabel}
        </span>
      </div>
    </div>
  );
}

export function PolarityAnalysisRowPrintHeaderBlock({
  row,
  index,
  compact = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  compact?: boolean;
}) {
  return (
    <div
      className={`${compact ? 'space-y-1.5' : 'space-y-2'}`}
      data-ego-ok-print-row-header-below-section
      data-ego-ok-print-keep-color
    >
      <p
        className={`font-semibold leading-snug text-slate-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}
      >
        <span className="mr-2 inline-flex align-middle">
          <EgoOkScaleOrdinalBadge n={index + 1} tone="neutral" compact={compact} />
        </span>
        <span className="text-slate-50">{row.id}</span>
        <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
      </p>
      <PolarityEgoAnalysisMetricStrip
        compact={compact}
        negativePct={row.negativePct}
        negativeBand={row.band}
        verdictSlot={<PolarityBandStarRating band={row.band} compact={compact} />}
      />
    </div>
  );
}

function InnerMindSingleRowGapChart({ row }: { row: InnerMindAnalysisRow }) {
  const valueTone = innerMindGapValueTextClass(row.okMinusEgo, 'onLight');
  return (
    <div className="relative pt-5">
      <div
        className="pointer-events-none absolute bottom-0 left-[calc(2.25rem+0.5rem)] right-[calc(3.35rem+0.5rem)] top-5 z-10"
        aria-hidden
      >
        <div className="relative h-full">
          <div className="pointer-events-none absolute left-1/2 top-[-3px] bottom-[-3px] z-10 w-px -translate-x-1/2 bg-emerald-600" />
          <span className="absolute left-1/2 top-[-22px] flex -translate-x-1/2 flex-col items-center text-[10px] font-semibold leading-none text-emerald-800">
            <span>0%</span>
            <span className="mt-0.5 text-[9px] font-medium text-emerald-900/85">(기준)</span>
          </span>
        </div>
      </div>
      <div className={OVERVIEW_BAR_CHART_VALUE_COL_CLASS}>
        <span className="font-mono text-xs font-bold text-slate-700">{row.egoShort}</span>
        <InnerMindBidirectionalGapBar okMinusEgo={row.okMinusEgo} gapPct={row.gapPct} />
        <InnerMindGapPctLabel
          okMinusEgo={row.okMinusEgo}
          gapPct={row.gapPct}
          tone="onLight"
          attachSignToValue
          signFollowsValueColor
          signGlyphClassName={`text-sm font-black leading-none sm:text-base ${valueTone}`}
          valueClassName={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${valueTone}`}
        />
      </div>
    </div>
  );
}

function CounselMetricChartAside({
  sentence,
  detailHref,
  detailLinkLabel,
  compact,
  bodyLead,
}: {
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
  compact?: boolean;
  bodyLead: string;
}) {
  if (!sentence && !(detailHref && detailLinkLabel)) return null;
  return (
    <div className="flex min-w-[10rem] flex-1 flex-col justify-center gap-2">
      {sentence ? <p className={`${bodyLead} text-slate-200`}>{sentence}</p> : null}
      {detailHref && detailLinkLabel ? (
        <CounselMetricDetailLink compact={compact} linkLabel={detailLinkLabel} onClick={detailHref} />
      ) : null}
    </div>
  );
}

export function InnerMindCounselMetricChartBlock({
  row,
  index: _index,
  compact = false,
  sentence,
  detailHref,
  detailLinkLabel,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  compact?: boolean;
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
}) {
  const bodyLead = compact ? 'text-xs leading-relaxed sm:text-sm' : 'text-sm leading-relaxed sm:text-base';

  return (
    <div className={`${compact ? 'mt-2 space-y-2' : 'mt-2.5 space-y-2.5'}`} data-ego-ok-counsel-metric-block="inner-mind">
      <CounselAnalysisKindTitle kind="inner-mind" egoId={row.egoShort} compact={compact} />
      <div className="flex flex-wrap items-center gap-3 gap-y-2">
        <div
          className={`w-[16.75rem] max-w-full shrink-0 ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
          data-ego-ok-inner-mind-chart-surface
          style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
        >
          <div className="px-1 pt-1 pb-2">
            <InnerMindSingleRowGapChart row={row} />
          </div>
        </div>
        <CounselMetricChartAside
          sentence={sentence}
          detailHref={detailHref}
          detailLinkLabel={detailLinkLabel}
          compact={compact}
          bodyLead={bodyLead}
        />
      </div>
    </div>
  );
}

export function PolarityCounselMetricChartBlock({
  row,
  index: _index,
  compact = false,
  sentence,
  detailHref,
  detailLinkLabel,
}: {
  row: EgogramPolarityRow;
  index: number;
  compact?: boolean;
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
}) {
  const bodyLead = compact ? 'text-xs leading-relaxed sm:text-sm' : 'text-sm leading-relaxed sm:text-base';

  return (
    <div className={`${compact ? 'mt-2 space-y-2' : 'mt-2.5 space-y-2.5'}`} data-ego-ok-counsel-metric-block="polarity">
      <CounselAnalysisKindTitle kind="polarity" egoId={row.id} compact={compact} />
      <div className="flex flex-wrap items-center gap-3 gap-y-2">
        <div
          className={`w-[16.75rem] max-w-full shrink-0 ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
          data-ego-ok-print-preserve-colors="true"
          style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
        >
          <div className="px-1 pt-1 pb-2">
            <OverviewBarPlot refPercentOnTrack={NEG_REF_PCT} refLabelHint="(권장)">
              <div className="contents">
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: PLUS243_EGO_ID_COLOR_ON_LIGHT[row.id] }}
                >
                  {row.id}
                </span>
                <div
                  className="relative h-3 overflow-hidden rounded-full ring-1 ring-slate-500/25"
                  style={{ backgroundColor: EGO_OK_OVERVIEW_BAR_TRACK_BG }}
                >
                  <div
                    className={`h-full rounded-full ${negativeBarClass(row.band)}`}
                    style={{ width: `${Math.min(100, row.negativePct)}%` }}
                  />
                </div>
                <span
                  className={`text-right text-xs font-bold tabular-nums ${
                    row.negativePct <= 50 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {row.negativePct}%
                </span>
              </div>
            </OverviewBarPlot>
          </div>
        </div>
        <CounselMetricChartAside
          sentence={sentence}
          detailHref={detailHref}
          detailLinkLabel={detailLinkLabel}
          compact={compact}
          bodyLead={bodyLead}
        />
      </div>
    </div>
  );
}
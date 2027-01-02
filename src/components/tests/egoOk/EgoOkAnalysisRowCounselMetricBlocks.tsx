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
  RefMarkLabelAtAnchor,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import { EgoOkScaleOrdinalBadge } from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { EgoOkScaleReturnToSummaryButton } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import type { EgoScaleId } from '@/lib/egoOkScoring';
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

/** 6~10 자아 요약 — 부정성·속마음·연계 peer 카드 공통 외곽 테두리 */
export const EGO_SUMMARY_INSIGHT_CARD_FRAME =
  'overflow-hidden rounded-xl border border-white/15 shadow-sm ring-1 ring-inset ring-white/10';

/** 부정성·속마음 분석 카드 면 (기본 black/25보다 약간 밝음) */
const COUNSEL_METRIC_BLOCK_SURFACE = 'bg-slate-800/50';

function negativeBarClass(band: EgogramPolarityRow['band']): string {
  if (band === 'within40') return 'bg-emerald-500';
  if (band === '41-45' || band === '46-50') return 'bg-amber-500';
  if (band === '51-55') return 'bg-orange-500';
  return 'bg-rose-500';
}

/** 부정성 막대(negativeBarClass)와 동일 채움색 — 상세보기 pill */
function polarityDetailPillFromBand(band: EgogramPolarityRow['band']): string {
  const fill = negativeBarClass(band);
  const tone: Record<string, string> = {
    'bg-emerald-500': 'border-emerald-600/50 hover:bg-emerald-400',
    'bg-amber-500': 'border-amber-600/50 hover:bg-amber-400',
    'bg-orange-500': 'border-orange-600/50 hover:bg-orange-400',
    'bg-rose-500': 'border-rose-600/50 hover:bg-rose-400',
  };
  return `border font-semibold text-slate-950 ${fill} ${tone[fill] ?? 'hover:brightness-110'}`;
}

/** 속마음 막대(InnerMindBidirectionalGapBar)와 동일 — 겉<속 sky, 겉>속 orange */
function innerMindDetailPillFromGap(okMinusEgo: number): string {
  if (okMinusEgo > 0) {
    return 'border-orange-600/50 bg-orange-500 font-semibold text-slate-950 hover:bg-orange-400';
  }
  if (okMinusEgo < 0) {
    return 'border-sky-600/50 bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400';
  }
  return 'border-slate-500/40 bg-slate-600 font-semibold text-slate-100 hover:bg-slate-500';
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

function counselMetricDetailLinkLabel(label: string): string {
  return label.replace(/^\s*\(|\)\s*$/g, '').trim();
}

/** 6~10 자아 요약 — 분석 카드 우측 상세보기 (pill, 카드 톤에 맞춘 테두리·배경) */
function CounselMetricDetailLink({
  linkLabel,
  onClick,
  compact,
  pillClass,
}: {
  linkLabel: string;
  onClick: () => void;
  compact?: boolean;
  pillClass: string;
}) {
  const size = compact ? 'text-xs' : 'text-sm';
  const text = counselMetricDetailLinkLabel(linkLabel);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex w-fit shrink-0 items-center gap-1 self-start rounded-lg border px-2.5 py-1.5 font-medium transition-colors ${size} ${pillClass}`}
      data-ego-ok-no-print
    >
      <span>{text}</span>
      <EgoOkReportNavTriangle direction="right" />
    </button>
  );
}

const COUNSEL_ANALYSIS_KIND_META = {
  polarity: {
    label: '부정성 분석',
    headerShell: 'border-l-[3px] border-l-rose-400/75 bg-rose-950/32',
    titleClass: 'text-rose-100',
    asideShell: 'bg-rose-950/22 ring-rose-400/15',
    detailPillClass:
      'border-rose-400/40 bg-rose-950/35 text-rose-100 hover:bg-rose-950/55',
  },
  'inner-mind': {
    label: '속마음 분석',
    headerShell: 'border-l-[3px] border-l-violet-400/75 bg-violet-950/32',
    titleClass: 'text-violet-100',
    asideShell: 'bg-violet-950/22 ring-violet-400/15',
    detailPillClass:
      'border-violet-400/40 bg-violet-950/35 text-violet-100 hover:bg-violet-950/55',
  },
} as const;

function CounselAnalysisMetricShell({
  kind,
  egoId,
  compact,
  chart,
  aside,
  scaleReturnInHeader = false,
}: {
  kind: 'polarity' | 'inner-mind';
  egoId: string;
  compact?: boolean;
  chart: ReactNode;
  aside: ReactNode;
  /** 부정성·속마음 탭 — 타이틀 줄 우측 「CP 자아 돌아가기」 pill */
  scaleReturnInHeader?: boolean;
}) {
  const meta = COUNSEL_ANALYSIS_KIND_META[kind];
  const pad = compact ? 'p-2.5' : 'p-3 sm:p-3.5';
  return (
    <section
      className={`${EGO_SUMMARY_INSIGHT_CARD_FRAME} ${COUNSEL_METRIC_BLOCK_SURFACE} ${pad}`}
      data-ego-ok-counsel-metric-block={kind === 'polarity' ? 'polarity' : 'inner-mind'}
    >
      <header
        className={`-mx-2.5 mb-2.5 border-b border-white/10 px-2.5 py-2 sm:-mx-3.5 sm:px-3.5 ${meta.headerShell} ${compact ? 'sm:-mx-2.5 sm:px-2.5' : ''}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
          <h4
            className={`min-w-0 font-semibold tracking-tight ${meta.titleClass} ${compact ? 'text-sm' : 'text-sm sm:text-[15px]'}`}
            data-ego-ok-counsel-analysis-title
          >
            {meta.label}{' '}
            <span className="font-mono text-[0.92em] tabular-nums text-slate-50">({egoId})</span>
          </h4>
          {scaleReturnInHeader ? (
            <EgoOkScaleReturnToSummaryButton scaleId={egoId as EgoScaleId} compact={compact} />
          ) : null}
        </div>
      </header>
      <div
        className={`flex flex-col gap-3 sm:flex-row sm:items-stretch ${compact ? 'gap-2.5 sm:gap-3.5' : 'gap-3 sm:gap-4'}`}
      >
        <div className="shrink-0 self-center sm:self-stretch">{chart}</div>
        {aside ? (
          <div
            className={`min-w-0 flex-1 border-t border-white/10 pt-3 sm:flex sm:flex-col sm:justify-center sm:border-t-0 sm:border-l sm:border-white/12 sm:pl-4 sm:pt-0 ${
              compact ? 'sm:pl-3.5' : 'sm:pl-4'
            }`}
          >
            {aside}
          </div>
        ) : null}
      </div>
    </section>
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
    <div className="relative pt-4">
      <div
        className="pointer-events-none absolute bottom-0 left-[calc(2.25rem+0.5rem)] right-[calc(3.35rem+0.5rem)] top-4 z-10"
        aria-hidden
      >
        <div className="relative h-full">
          <div className="pointer-events-none absolute left-1/2 top-[-3px] bottom-[-3px] z-10 w-px -translate-x-1/2 bg-emerald-600" />
          <span className="absolute left-1/2 top-[-15px]">
            <RefMarkLabelAtAnchor percent={0} parenHint="기준%" />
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
  kind,
  sentence,
  detailHref,
  detailLinkLabel,
  compact,
  bodyLead,
  detailPillClass,
}: {
  kind: 'polarity' | 'inner-mind';
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
  compact?: boolean;
  bodyLead: string;
  /** 막대 색과 동일 — 미지정 시 kind 기본 톤 */
  detailPillClass?: string;
}) {
  if (!sentence && !(detailHref && detailLinkLabel)) return null;
  const meta = COUNSEL_ANALYSIS_KIND_META[kind];
  return (
    <div
      className={`flex min-w-0 flex-col justify-center gap-2.5 rounded-lg px-2.5 py-2 ring-1 ring-inset ${meta.asideShell} ${compact ? 'text-left' : ''}`}
    >
      {sentence ? (
        <p className={`${bodyLead} text-slate-100/95 [text-wrap:pretty]`}>{sentence}</p>
      ) : null}
      {detailHref && detailLinkLabel ? (
        <CounselMetricDetailLink
          compact={compact}
          linkLabel={detailLinkLabel}
          onClick={detailHref}
          pillClass={detailPillClass ?? meta.detailPillClass}
        />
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
  scaleReturnInHeader = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  compact?: boolean;
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
  scaleReturnInHeader?: boolean;
}) {
  const bodyLead = compact ? 'text-xs leading-relaxed sm:text-sm' : 'text-sm leading-relaxed sm:text-base';

  const chart = (
    <div
      className={`w-[16.75rem] max-w-full ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
      data-ego-ok-inner-mind-chart-surface
      style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
    >
      <div className="px-1 pt-1 pb-2">
        <InnerMindSingleRowGapChart row={row} />
      </div>
    </div>
  );

  return (
    <CounselAnalysisMetricShell
      kind="inner-mind"
      egoId={row.egoShort}
      compact={compact}
      scaleReturnInHeader={scaleReturnInHeader}
      chart={chart}
      aside={
        <CounselMetricChartAside
          kind="inner-mind"
          sentence={sentence}
          detailHref={detailHref}
          detailLinkLabel={detailLinkLabel}
          compact={compact}
          bodyLead={bodyLead}
          detailPillClass={innerMindDetailPillFromGap(row.okMinusEgo)}
        />
      }
    />
  );
}

export function PolarityCounselMetricChartBlock({
  row,
  index: _index,
  compact = false,
  sentence,
  detailHref,
  detailLinkLabel,
  scaleReturnInHeader = false,
}: {
  row: EgogramPolarityRow;
  index: number;
  compact?: boolean;
  sentence?: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
  scaleReturnInHeader?: boolean;
}) {
  const bodyLead = compact ? 'text-xs leading-relaxed sm:text-sm' : 'text-sm leading-relaxed sm:text-base';

  const chart = (
    <div
      className={`w-[16.75rem] max-w-full ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
      data-ego-ok-print-preserve-colors="true"
      style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
    >
      <div className="px-1 pt-1 pb-2">
        <OverviewBarPlot refPercentOnTrack={NEG_REF_PCT} refLabelParenHint="권장%">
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
  );

  return (
    <CounselAnalysisMetricShell
      kind="polarity"
      egoId={row.id}
      compact={compact}
      scaleReturnInHeader={scaleReturnInHeader}
      chart={chart}
      aside={
        <CounselMetricChartAside
          kind="polarity"
          sentence={sentence}
          detailHref={detailHref}
          detailLinkLabel={detailLinkLabel}
          compact={compact}
          bodyLead={bodyLead}
          detailPillClass={polarityDetailPillFromBand(row.band)}
        />
      }
    />
  );
}
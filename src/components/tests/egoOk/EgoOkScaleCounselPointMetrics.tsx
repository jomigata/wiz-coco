'use client';

import type { ReactNode } from 'react';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { PolarityShareRich } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  egogramPolarityBandChipCopy,
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  innerMindBandTone,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

function CounselMetricDetailLink({
  linkLabel,
  onClick,
  compact,
}: {
  linkLabel: string;
  onClick: () => void;
  compact?: boolean;
}) {
  const size = compact ? 'text-xs' : 'text-sm';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 self-center transition-colors ${size} hover:opacity-90`}
    >
      <span className="font-normal text-white">{linkLabel}</span>
      <span className="font-semibold text-sky-300"> 상세보기 →</span>
    </button>
  );
}

function CounselMetricBulletRow({
  label,
  children,
  detailHref,
  detailLinkLabel,
  compact,
}: {
  label: string;
  children: ReactNode;
  detailHref?: () => void;
  detailLinkLabel?: string;
  compact?: boolean;
}) {
  const body = compact ? 'text-xs leading-relaxed sm:text-sm' : 'text-sm leading-relaxed sm:text-base';
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
      <p className={`min-w-0 flex-1 ${body}`}>
        <span className="text-slate-500" aria-hidden>
          *
        </span>{' '}
        <span className="font-semibold text-slate-200">{label} :</span>{' '}
        <span className="text-slate-100">{children}</span>
      </p>
      {detailHref && detailLinkLabel ? (
        <CounselMetricDetailLink compact={compact} linkLabel={detailLinkLabel} onClick={detailHref} />
      ) : null}
    </div>
  );
}

function PolarityCounselInlineValues({
  scale,
  polarityRow,
  compact,
}: {
  scale: EgoOkScaleScore;
  polarityRow: EgogramPolarityRow;
  compact?: boolean;
}) {
  const diff = polarityRow.positivePct - polarityRow.negativePct;
  const diffLabel = `${diff > 0 ? '+' : ''}${diff}%`;
  const bandCopy = egogramPolarityBandChipCopy(polarityRow.band);
  const bandTone = negativeBandTone(polarityRow.band).split(' ')[0] ?? 'text-slate-200';
  const pctSize = compact ? 'text-sm font-bold' : 'text-base font-bold';

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <PolarityShareRich
        pole="부정"
        pct={polarityRow.negativePct}
        raw={scale.negativeRaw}
        pctClassName={pctSize}
        scoreClassName="text-[0.9em] font-semibold text-slate-400"
      />
      <PolarityShareRich
        pole="긍정"
        pct={polarityRow.positivePct}
        raw={scale.positiveRaw}
        pctClassName={pctSize}
        scoreClassName="text-[0.9em] font-semibold text-slate-400"
      />
      <span className="text-slate-400">차이</span>
      <span className="text-sm font-bold tabular-nums text-amber-200">{diffLabel}</span>
      <span className="font-black leading-none text-amber-300" aria-hidden>
        →
      </span>
      <span className={`text-sm font-semibold ${bandTone}`}>{bandCopy.label}</span>
    </span>
  );
}

function InnerMindCounselInlineValues({ row, compact }: { row: InnerMindAnalysisRow; compact?: boolean }) {
  const sep = 'text-slate-500/90';
  const bandTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
      <span>
        겉({row.egoShort}){' '}
        <span className="font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
      </span>
      <span className={sep} aria-hidden>
        ·
      </span>
      <span>
        속({row.okShort}){' '}
        <span className="font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
      </span>
      <span className={sep} aria-hidden>
        ·
      </span>
      <span className="inline-flex items-baseline gap-0.5">
        차이(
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
        )
      </span>
      <span className="font-black leading-none text-amber-300" aria-hidden>
        →
      </span>
      <span className={`text-sm font-semibold ${bandTone}`}>{row.bandLabel}</span>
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
  const gap = compact ? 'space-y-1.5' : 'space-y-2';

  return (
    <div className={gap}>
      <CounselMetricBulletRow
        label="부정성"
        compact={compact}
        detailLinkLabel="(부정성)"
        detailHref={tabNav ? () => tabNav.openAnalysisDetail('polarity', scaleId) : undefined}
      >
        <PolarityCounselInlineValues scale={scale} polarityRow={polarityRow} compact={compact} />
      </CounselMetricBulletRow>
      {innerMindRow ? (
        <CounselMetricBulletRow
          label="속마음"
          compact={compact}
          detailLinkLabel="(속마음)"
          detailHref={tabNav ? () => tabNav.openAnalysisDetail('inner', scaleId) : undefined}
        >
          <InnerMindCounselInlineValues row={innerMindRow} compact={compact} />
        </CounselMetricBulletRow>
      ) : null}
    </div>
  );
}
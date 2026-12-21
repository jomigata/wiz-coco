'use client';

import type { ReactNode } from 'react';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  classifyEgogramNegativePct,
  egogramPolarityBandChipCopy,
  egogramPolaritySharePercents,
  formatEgogramPolaritySignedDiffLabel,
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  formatInnerMindGapPct,
  innerMindBandTone,
  innerMindCounselEnergySideLabel,
  innerMindCounselRelativeSizePhrase,
  innerMindGapPctForCounsel,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 상담 포인트 본문 — ScaleNoteLine과 동일 다이아몬드 */
function CounselNoteDiamond({ compact }: { compact?: boolean }) {
  return (
    <span
      aria-hidden
      className={`h-1.5 w-1.5 shrink-0 rotate-45 bg-sky-200/80 ${compact ? 'mt-[0.35rem]' : 'mt-[0.55rem]'}`}
    />
  );
}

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
      <div className={`flex min-w-0 flex-1 gap-1.5 text-slate-200 ${body}`}>
        <CounselNoteDiamond compact={compact} />
        <p className="min-w-0 flex-1">
          <span className="font-semibold text-slate-200">{label} :</span>{' '}
          <span className="text-slate-100">{children}</span>
        </p>
      </div>
      {detailHref && detailLinkLabel ? (
        <CounselMetricDetailLink compact={compact} linkLabel={detailLinkLabel} onClick={detailHref} />
      ) : null}
    </div>
  );
}

function PolarityCounselSentence({ scale }: { scale: EgoOkScaleScore }) {
  const { posPct, negPct } = egogramPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const diffLabel = formatEgogramPolaritySignedDiffLabel(posPct, negPct);
  const band = classifyEgogramNegativePct(negPct);
  const bandLabel = egogramPolarityBandChipCopy(band).label;
  const bandTone = negativeBandTone(band).split(' ')[0] ?? 'text-slate-200';

  return (
    <>
      부정 <span className="font-bold tabular-nums text-rose-300">{negPct}%</span>로 긍정과의 차이가{' '}
      <span className="font-bold tabular-nums text-amber-200">{diffLabel}</span>로{' '}
      <span className={`font-semibold ${bandTone}`}>{bandLabel}</span> 수준이다.
    </>
  );
}

function InnerMindCounselSentence({ row }: { row: InnerMindAnalysisRow }) {
  const gapPct = innerMindGapPctForCounsel(row.egoScore, row.okScore, row.okMinusEgo);
  const gapSigned = formatInnerMindGapPct(row.okMinusEgo, gapPct);
  const bandTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const energy = innerMindCounselEnergySideLabel(row.okMinusEgo);

  if (row.okMinusEgo === 0 || gapPct === 0) {
    return (
      <>
        겉과 속의 차이가{' '}
        <span className="font-bold tabular-nums text-violet-200">{gapSigned}</span>로{' '}
        <span className={`font-semibold ${bandTone}`}>{row.bandLabel}</span>의 겉·속 에너지가
        비슷하다.
      </>
    );
  }

  const sizePhrase = innerMindCounselRelativeSizePhrase(row.band);

  return (
    <>
      겉과 속의 차이가{' '}
      <span className="font-bold tabular-nums text-violet-200">{gapSigned}</span>로{' '}
      <span className={`font-semibold ${bandTone}`}>{row.bandLabel}</span>의 {energy}가 {sizePhrase}.
    </>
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
        <PolarityCounselSentence scale={scale} />
      </CounselMetricBulletRow>
      {innerMindRow ? (
        <CounselMetricBulletRow
          label="속마음"
          compact={compact}
          detailLinkLabel="(속마음)"
          detailHref={tabNav ? () => tabNav.openAnalysisDetail('inner', scaleId) : undefined}
        >
          <InnerMindCounselSentence row={innerMindRow} />
        </CounselMetricBulletRow>
      ) : null}
    </div>
  );
}
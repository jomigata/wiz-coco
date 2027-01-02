'use client';

import type { ReactNode } from 'react';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  InnerMindCounselMetricChartBlock,
  PolarityCounselMetricChartBlock,
} from '@/components/tests/egoOk/EgoOkAnalysisRowCounselMetricBlocks';
import {
  egogramPolarityBandChipCopy,
  formatNegativePctGapFromRecommended,
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  formatInnerMindGapPct,
  innerMindBandTone,
  innerMindCounselEnergySideLabel,
  innerMindCounselRelativeSizePhrase,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { formatPolarityCounselMetricRegulationClause } from '@/lib/egoOkPolarityPlus243Bridge';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { plus243BandParenLabel } from '@/lib/egoOkPlus243StageWording';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export function PolarityCounselSentence({
  polarityRow,
  scale,
}: {
  polarityRow: EgogramPolarityRow;
  scale?: EgoOkScaleScore;
}) {
  const gapLabel = formatNegativePctGapFromRecommended(polarityRow.negativePct);
  const band = egogramPolarityBandChipCopy(polarityRow.band).label;
  const bandTone = negativeBandTone(polarityRow.band).split(' ')[0] ?? 'text-slate-200';
  const stageClause =
    scale && formatPolarityCounselMetricRegulationClause(scale, polarityRow);
  const stage = scale ? rawScoreToPlus243Tier(scale.raw).stage : null;
  const stageParen = stage !== null ? plus243BandParenLabel(stage) : null;

  return (
    <>
      {stage !== null ? (
        <>
          243+{' '}
          <span className="font-bold tabular-nums text-slate-200">{stage}단계</span>
          {stageParen ? (
            <span className="text-slate-400">({stageParen})</span>
          ) : (
            <span className="text-slate-400">(권장)</span>
          )}
          와 부정{' '}
        </>
      ) : (
        <>부정 </>
      )}
      <span className="font-bold tabular-nums text-rose-300">{polarityRow.negativePct}%</span>
      {stage !== null ? <>를 짝지어</> : <>이며, 권장 구간(40% 이하) 대비</>}{' '}
      {stage === null ? (
        <>
          <span className="font-bold tabular-nums text-amber-200">{gapLabel}</span>로{' '}
        </>
      ) : null}{' '}
      <span className={`font-semibold ${bandTone}`}>{band}</span>
      {stage !== null ? <> 구간이다.</> : <> 수준이다.</>}
      {stageClause ? (
        <span className="mt-1 block text-slate-300/95">{stageClause}</span>
      ) : null}
    </>
  );
}

export function InnerMindCounselSentence({ row }: { row: InnerMindAnalysisRow }) {
  const gapSigned = formatInnerMindGapPct(row.okMinusEgo, row.gapPct);
  const bandTone = innerMindBandTone(row.band).split(' ')[0] ?? 'text-slate-200';
  const energy = innerMindCounselEnergySideLabel(row.okMinusEgo);

  if (row.okMinusEgo === 0 || row.gapPct === 0) {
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

function polarityRowListIndex(scaleId: EgoScaleId, polarityRow: EgogramPolarityRow): number {
  const order = ['CP', 'NP', 'A', 'FC', 'AC'] as const;
  const fromId = order.indexOf(polarityRow.id as (typeof order)[number]);
  if (fromId >= 0) return fromId;
  return order.indexOf(scaleId);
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
  const polarityIndex = polarityRowListIndex(scaleId, polarityRow);
  const innerIndex =
    innerMindRow != null
      ? (['CP', 'NP', 'A', 'FC', 'AC'] as const).indexOf(innerMindRow.egoId as EgoScaleId)
      : 0;

  const gap = compact ? 'space-y-2.5' : 'space-y-3';
  const polarityLead = compact
    ? 'border-t border-white/10 pt-4 mt-1'
    : 'border-t border-white/10 pt-5 mt-2';

  return (
    <div className={gap}>
      <div className={polarityLead}>
      <PolarityCounselMetricChartBlock
        row={polarityRow}
        index={polarityIndex >= 0 ? polarityIndex : 0}
        compact={compact}
        sentence={<PolarityCounselSentence polarityRow={polarityRow} scale={scale} />}
        detailLinkLabel="부정성 상세보기"
        detailHref={tabNav ? () => tabNav.openAnalysisDetail('polarity', scaleId) : undefined}
      />
      </div>
      {innerMindRow ? (
        <InnerMindCounselMetricChartBlock
          row={innerMindRow}
          index={innerIndex >= 0 ? innerIndex : 0}
          compact={compact}
          sentence={<InnerMindCounselSentence row={innerMindRow} />}
          detailLinkLabel="속마음 상세보기"
          detailHref={tabNav ? () => tabNav.openAnalysisDetail('inner', scaleId) : undefined}
        />
      ) : null}
    </div>
  );
}
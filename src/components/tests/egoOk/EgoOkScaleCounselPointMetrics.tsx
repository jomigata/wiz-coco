'use client';

import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import {
  InnerMindCounselMetricChartBlock,
  PolarityCounselMetricChartBlock,
} from '@/components/tests/egoOk/EgoOkAnalysisRowCounselMetricBlocks';
import { PolarityReadingInsightSections } from '@/components/tests/egoOk/EgoOkEgogramPolarityPanel';
import { InnerMindRowInsightSections } from '@/components/tests/egoOk/EgoOkInnerMindPanel';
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
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export function PolarityCounselSentence({ polarityRow }: { polarityRow: EgogramPolarityRow }) {
  const gapLabel = formatNegativePctGapFromRecommended(polarityRow.negativePct);
  const band = egogramPolarityBandChipCopy(polarityRow.band).label;
  const bandTone = negativeBandTone(polarityRow.band).split(' ')[0] ?? 'text-slate-200';

  return (
    <>
      부정{' '}
      <span className="font-bold tabular-nums text-rose-300">{polarityRow.negativePct}%</span>이며, 권장
      구간(40% 이하) 대비{' '}
      <span className="font-bold tabular-nums text-amber-200">{gapLabel}</span>로{' '}
      <span className={`font-semibold ${bandTone}`}>{band}</span> 수준이다.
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

function ScalePosterInlineDetailPanel({
  panelId,
  tone,
  compact,
  children,
}: {
  panelId: string;
  tone: 'polarity' | 'inner-mind';
  compact?: boolean;
  children: ReactNode;
}) {
  const shell =
    tone === 'polarity'
      ? 'border-rose-400/30 bg-rose-950/20 ring-rose-400/10'
      : 'border-violet-400/30 bg-violet-950/20 ring-violet-400/10';
  return (
    <div
      id={panelId}
      className={`mt-2.5 rounded-lg border px-2.5 py-2.5 ring-1 ring-inset sm:px-3 sm:py-3 ${shell} ${
        compact ? 'space-y-2' : 'space-y-2.5'
      }`}
      data-ego-ok-scale-poster-inline-detail={tone}
    >
      <p className={`font-medium text-slate-300 ${compact ? 'text-xs' : 'text-sm'}`}>
        {tone === 'polarity' ? '부정성 상세 (이 자아)' : '속마음 상세 (이 자아)'}
      </p>
      {children}
    </div>
  );
}

export function EgoOkScaleCounselPointMetrics({
  scaleId,
  scale,
  polarityRow,
  innerMindRow,
  report,
  compact = false,
}: {
  scaleId: EgoScaleId;
  scale: EgoOkScaleScore;
  polarityRow: EgogramPolarityRow;
  innerMindRow: InnerMindAnalysisRow | null;
  report: EgoOkReport;
  compact?: boolean;
}) {
  const [polarityOpen, setPolarityOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);
  const polarityPanelId = useId();
  const innerPanelId = useId();
  const polarityAnchorRef = useRef<HTMLDivElement>(null);
  const innerAnchorRef = useRef<HTMLDivElement>(null);

  const polarityIndex = polarityRowListIndex(scaleId, polarityRow);
  const innerIndex =
    innerMindRow != null
      ? (['CP', 'NP', 'A', 'FC', 'AC'] as const).indexOf(innerMindRow.egoId as EgoScaleId)
      : 0;

  const scrollNear = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }, []);

  const togglePolarity = useCallback(() => {
    setPolarityOpen((prev) => {
      const next = !prev;
      if (next) scrollNear(polarityAnchorRef.current);
      return next;
    });
  }, [scrollNear]);

  const toggleInner = useCallback(() => {
    setInnerOpen((prev) => {
      const next = !prev;
      if (next) scrollNear(innerAnchorRef.current);
      return next;
    });
  }, [scrollNear]);

  const gap = compact ? 'space-y-2.5' : 'space-y-3';
  const polarityLead = compact
    ? 'border-t border-white/10 pt-4 mt-1'
    : 'border-t border-white/10 pt-5 mt-2';

  return (
    <div className={gap}>
      <div className={polarityLead} ref={polarityAnchorRef}>
        <PolarityCounselMetricChartBlock
          row={polarityRow}
          index={polarityIndex >= 0 ? polarityIndex : 0}
          compact={compact}
          sentence={<PolarityCounselSentence polarityRow={polarityRow} />}
          detailLinkLabel={polarityOpen ? '(부정성 접기)' : '(부정성 상세보기)'}
          detailHref={togglePolarity}
          detailExpanded={polarityOpen}
          detailControlsId={polarityPanelId}
        />
        {polarityOpen ? (
          <ScalePosterInlineDetailPanel panelId={polarityPanelId} tone="polarity" compact={compact}>
            <PolarityReadingInsightSections
              scaleId={scaleId}
              scale={scale}
              report={report}
              polarityRow={polarityRow}
              polarityRowIndex={polarityIndex >= 0 ? polarityIndex : 0}
              compact={compact}
              omitCounselMetricChart
            />
          </ScalePosterInlineDetailPanel>
        ) : null}
      </div>
      {innerMindRow ? (
        <div ref={innerAnchorRef}>
          <InnerMindCounselMetricChartBlock
            row={innerMindRow}
            index={innerIndex >= 0 ? innerIndex : 0}
            compact={compact}
            sentence={<InnerMindCounselSentence row={innerMindRow} />}
            detailLinkLabel={innerOpen ? '(속마음 접기)' : '(속마음 상세보기)'}
            detailHref={toggleInner}
            detailExpanded={innerOpen}
            detailControlsId={innerPanelId}
          />
          {innerOpen ? (
            <ScalePosterInlineDetailPanel panelId={innerPanelId} tone="inner-mind" compact={compact}>
              <InnerMindRowInsightSections
                row={innerMindRow}
                index={innerIndex >= 0 ? innerIndex : 0}
                compact={compact}
                omitCounselMetricChart
              />
            </ScalePosterInlineDetailPanel>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
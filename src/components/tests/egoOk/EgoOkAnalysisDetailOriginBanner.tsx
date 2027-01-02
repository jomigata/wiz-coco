'use client';

import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import {
  useEgoOkReportTabNav,
  type EgoOkAnalysisDetailTab,
} from '@/components/tests/egoOk/egoOkReportTabNav';

function detailTrailLabel(tab: EgoOkAnalysisDetailTab): string {
  return tab === 'polarity' ? '부정성 상세' : '속마음 상세';
}

/** 6~9 요약 → 10·11 상세 진입 시 — 「CP 요약 › 부정성 상세」 배너 */
export function EgoOkAnalysisDetailOriginBanner({
  detailTab,
  compact = false,
}: {
  detailTab: EgoOkAnalysisDetailTab;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  const target = tabNav?.analysisReturnTarget;
  if (!target) return null;

  let originLabel: string;
  if (target.kind === 'scale-analysis') {
    originLabel = `${target.scaleId} 요약`;
  } else {
    originLabel = '상담 순서';
  }

  const trail = detailTrailLabel(detailTab);
  const textSize = compact ? 'text-xs' : 'text-sm';

  return (
    <div
      className={`sticky top-0 z-30 rounded-xl border border-amber-400/40 bg-amber-950/85 shadow-md shadow-black/25 ring-1 ring-inset ring-amber-400/20 backdrop-blur-sm ${
        compact ? 'mb-2 px-2.5 py-2' : 'mb-3 px-3 py-2.5'
      }`}
      data-ego-ok-analysis-detail-origin-banner
      role="navigation"
      aria-label={`${originLabel}에서 ${trail}로 이동함`}
    >
      <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 ${textSize}`}>
        <p className="min-w-0 leading-snug text-slate-200">
          <button
            type="button"
            onClick={() => tabNav?.returnToAnalysisOrigin()}
            className="font-medium text-amber-200 underline-offset-2 transition-colors hover:text-amber-50 hover:underline"
          >
            {originLabel}
          </button>
          <span className="mx-1.5 select-none text-slate-500" aria-hidden>
            ›
          </span>
          <span className="font-semibold text-slate-50">{trail}</span>
        </p>
        <button
          type="button"
          onClick={() => tabNav?.returnToAnalysisOrigin()}
          className="inline-flex shrink-0 items-center gap-0.5 font-normal text-amber-200/95 transition-colors hover:text-amber-50"
        >
          요약으로 돌아가기
          <EgoOkReportNavTriangle direction="left" />
        </button>
      </div>
    </div>
  );
}
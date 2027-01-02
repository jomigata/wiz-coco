'use client';

import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 6~10 요약 → 부정성·속마음 상세 — 포커스 모드 상단 복귀 */
export function EgoOkAnalysisSummaryFocusBanner({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  if (!tabNav?.analysisReturnTarget || tabNav.analysisReturnTarget.kind !== 'scale-analysis') {
    return null;
  }
  if (tabNav.analysisReturnTarget.scaleId !== scaleId) return null;

  const pad = compact ? 'px-2.5 py-2' : 'px-3 py-2.5';
  const text = compact ? 'text-xs' : 'text-sm';

  return (
    <div
      className={`mb-2 rounded-xl border border-amber-400/35 bg-amber-950/35 ring-1 ring-inset ring-amber-400/15 ${pad}`}
      data-ego-ok-summary-focus-banner
    >
      <button
        type="button"
        onClick={() => tabNav.returnToAnalysisOrigin()}
        className={`inline-flex w-full items-center gap-2 text-left font-semibold text-amber-100 transition-colors hover:text-amber-50 ${text}`}
      >
        <span className="inline-flex shrink-0 items-center text-amber-300/90" aria-hidden>
          <EgoOkReportNavTriangle direction="left" />
        </span>
        <span>
          <span className="font-mono tabular-nums text-amber-50">{scaleId}</span> 요약으로 돌아가기
        </span>
      </button>
      <p className={`mt-1.5 pl-6 text-slate-400 ${compact ? 'text-[11px] leading-snug' : 'text-xs leading-relaxed'}`}>
        지금은 {scaleId}만 펼쳐 두었습니다. 다른 자아는 접혀 있습니다.
      </p>
    </div>
  );
}
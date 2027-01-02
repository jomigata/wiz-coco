'use client';

import {
  egoOkScaleAnalysisTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import type { EgoScaleId } from '@/lib/egoOkScoring';

function useShowScaleReturnFromAnalysisOrigin(scaleId: EgoScaleId): boolean {
  const tabNav = useEgoOkReportTabNav();
  const target = tabNav?.analysisReturnTarget;
  return target != null && target.scaleId === scaleId;
}

function useScaleReturnToSummaryAction(scaleId: EgoScaleId) {
  const tabNav = useEgoOkReportTabNav();
  if (!tabNav) return null;
  return () => {
    const returnTarget = tabNav.analysisReturnTarget;
    if (returnTarget?.scaleId === scaleId) {
      tabNav.returnToAnalysisOrigin();
      return;
    }
    tabNav.navigateToScaleAnalysisSummary(scaleId);
  };
}

/** 9·10 상담 포인트 — 괄호·화살표 인라인 링크 */
export function EgoOkScaleAnalysisShortcutLink({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  const onClick = useScaleReturnToSummaryAction(scaleId);
  const showReturn = useShowScaleReturnFromAnalysisOrigin(scaleId);
  const size = compact ? 'text-xs' : 'text-sm';
  const scaleTitle = egoOkScaleAnalysisTitle(scaleId);
  if (!onClick || !showReturn) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-0.5 transition-colors ${size} hover:opacity-90`}
      data-ego-ok-no-print
    >
      <span className="font-normal text-white">
        ({scaleTitle} 돌아가기{' '}
        <EgoOkReportNavTriangle direction="left" />)
      </span>
    </button>
  );
}

/** 부정성·속마음 분석 카드 타이틀 행 — 앰버 pill (단일 보기 상단 버튼과 동일 톤) */
export function EgoOkScaleReturnToSummaryButton({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  const onClick = useScaleReturnToSummaryAction(scaleId);
  const showReturn = useShowScaleReturnFromAnalysisOrigin(scaleId);
  if (!onClick || !showReturn) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-1.5 font-medium text-amber-100 transition-colors hover:bg-amber-950/55 ${
        compact ? 'text-xs' : 'text-sm'
      }`}
      data-ego-ok-no-print
    >
      {egoOkScaleAnalysisTitle(scaleId)} 돌아가기
    </button>
  );
}

export { EgoOkCounselPointSectionHeading } from '@/components/tests/egoOk/EgoOkCounselPointSectionHeading';
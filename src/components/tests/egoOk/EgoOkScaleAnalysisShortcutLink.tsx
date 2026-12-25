'use client';

import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 9·10번 상세 — 이전 화면(4~8 자아 탭 또는 13번 상담 순서 상세)으로 복귀 */
export function EgoOkScaleAnalysisShortcutLink({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  const size = compact ? 'text-xs' : 'text-sm';
  if (!tabNav) return null;

  const handleClick = () => {
    if (tabNav.analysisReturnTarget) {
      tabNav.returnToAnalysisOrigin();
      return;
    }
    tabNav.selectTab(EGO_OK_SCALE_ANALYSIS_TAB[scaleId]);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`shrink-0 transition-colors ${size} hover:opacity-90`}
    >
      <span className="font-normal text-white">(이전으로 돌아가기)</span>
      <span className="font-semibold text-sky-300"> -&gt;</span>
    </button>
  );
}
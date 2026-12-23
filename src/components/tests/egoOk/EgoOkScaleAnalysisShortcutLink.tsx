'use client';

import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 5~9 자아 분석 탭으로 이동 — 예: (CP 바로가기) -> */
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

  return (
    <button
      type="button"
      onClick={() => tabNav.selectTab(EGO_OK_SCALE_ANALYSIS_TAB[scaleId])}
      className={`shrink-0 transition-colors ${size} hover:opacity-90`}
    >
      <span className="font-normal text-white">({scaleId}자아 바로가기)</span>
      <span className="font-semibold text-sky-300"> -&gt;</span>
    </button>
  );
}
'use client';

import type { ReactNode } from 'react';
import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  egoOkScaleAnalysisTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import { EgoOkReportNavTriangle } from '@/components/tests/egoOk/egoOkReportNavTriangle';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 9·10번 상세 — 자아 타이틀 복귀(4~8 탭 또는 13번 상담 순서 상세) */
export function EgoOkScaleAnalysisShortcutLink({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  const size = compact ? 'text-xs' : 'text-sm';
  const scaleTitle = egoOkScaleAnalysisTitle(scaleId);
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
      className={`inline-flex shrink-0 items-center gap-0.5 transition-colors ${size} hover:opacity-90`}
    >
      <span className="font-normal text-white">
        ({scaleTitle} 돌아가기{' '}
        <EgoOkReportNavTriangle direction="left" />)
      </span>
    </button>
  );
}

/** 상담 포인트 마지막 줄 — 본문 좌측 · (○○ 자아 돌아가기) 우측 끝 */
export function EgoOkCounselPointLastLineWithReturn({
  scaleId,
  compact = false,
  children,
  className = '',
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-x-2 gap-y-1 ${className}`.trim()}>
      <div className="min-w-0 flex-1">{children}</div>
      <EgoOkScaleAnalysisShortcutLink scaleId={scaleId} compact={compact} />
    </div>
  );
}
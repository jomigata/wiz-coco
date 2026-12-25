'use client';

import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  egoOkScaleAnalysisTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

function ReturnTriangleIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`inline-block h-[0.65em] w-[0.65em] shrink-0 align-middle ${className}`}
      viewBox="0 0 8 10"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 0 L0 5 L8 10 Z" />
    </svg>
  );
}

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
        <ReturnTriangleIcon className="text-red-500" />)
      </span>
    </button>
  );
}
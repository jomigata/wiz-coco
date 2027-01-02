'use client';

import type { ReactNode } from 'react';
import {
  egoOkScaleAnalysisTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 단일 자아 보기 — 섹션 타이틀 행 우측 「CP 자아 돌아가기」 (상담 포인트 복귀와 동일 문구) */
export function EgoOkAnalysisSingleEgoTitleRow({
  title,
  subtitle,
  titleTextClass,
  egoScaleId,
  compact = false,
  titleRef,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  titleTextClass: string;
  egoScaleId: EgoScaleId;
  compact?: boolean;
  titleRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const tabNav = useEgoOkReportTabNav();
  const returnTarget = tabNav?.analysisReturnTarget;
  const showReturn = returnTarget != null && returnTarget.scaleId === egoScaleId;

  return (
    <div
      ref={titleRef}
      className={`flex flex-wrap items-start justify-between gap-x-3 ${compact ? 'gap-y-1' : 'gap-y-1.5'}`}
    >
      <div className="min-w-0 flex-1">
        <p className={`${compact ? 'mb-0.5' : 'mb-1'} font-semibold text-slate-100 ${titleTextClass}`}>
          {title}
        </p>
        {subtitle}
      </div>
      {showReturn ? (
        <button
          type="button"
          className={`shrink-0 rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-1.5 font-medium text-amber-100 transition-colors hover:bg-amber-950/55 ${
            compact ? 'text-xs' : 'text-sm'
          }`}
          onClick={() => tabNav?.returnToAnalysisOrigin()}
        >
          {egoOkScaleAnalysisTitle(egoScaleId)} 돌아가기
        </button>
      ) : null}
    </div>
  );
}
'use client';

import { useEgoOkReportTabNav, type EgoOkAnalysisDetailTab } from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import type { EgoScaleId } from '@/lib/egoOkScoring';

export function EgoOkAnalysisSingleEgoBanner({
  tab,
  egoId,
  compact = false,
}: {
  tab: EgoOkAnalysisDetailTab;
  egoId: EgoScaleId;
  compact?: boolean;
}) {
  const tabNav = useEgoOkReportTabNav();
  const tabLabel = tab === 'polarity' ? '부정성' : '속마음';
  const name = EGO_ENERGY_DISPLAY_NAMES[egoId];
  const pad = compact ? 'px-2.5 py-2' : 'px-3 py-2.5';

  return (
    <div
      className={`mb-3 rounded-xl border border-sky-400/35 bg-sky-950/30 ring-1 ring-inset ring-sky-400/15 ${pad}`}
      data-ego-ok-single-ego-banner
    >
      <p className={`font-semibold text-sky-100 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
        {egoId} ({name}) — {tabLabel} 단일 보기
      </p>
      <p className={`mt-1 text-slate-400 ${compact ? 'text-xs' : 'text-xs sm:text-sm'}`}>
        다른 자아 목록은 숨겼습니다. 전체 비교가 필요하면 아래 버튼을 누르세요.
      </p>
      <div className={`mt-2.5 flex flex-wrap items-center gap-2 ${compact ? 'gap-1.5' : ''}`}>
        {tabNav?.analysisReturnTarget ? (
          <button
            type="button"
            className={`rounded-lg border border-amber-400/40 bg-amber-950/35 px-2.5 py-1.5 font-medium text-amber-100 transition-colors hover:bg-amber-950/55 ${
              compact ? 'text-xs' : 'text-sm'
            }`}
            onClick={() => tabNav.returnToAnalysisOrigin()}
          >
            자아 요약으로 돌아가기
          </button>
        ) : null}
        <button
          type="button"
          className={`rounded-lg border border-white/15 bg-black/25 px-2.5 py-1.5 font-medium text-slate-200 transition-colors hover:bg-white/5 ${
            compact ? 'text-xs' : 'text-sm'
          }`}
          onClick={() => tabNav?.clearSingleEgoView(tab)}
        >
          전체 자아 보기
        </button>
      </div>
    </div>
  );
}
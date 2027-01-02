'use client';

import { EgoOkScaleAnalysisShortcutLink } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import { EgoOkReportInsightSectionLabel } from '@/components/tests/egoOk/egoOkReportReadable';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 속마음·부정성 — 상담 포인트 제목 우측에 (○○ 자아 돌아가기) */
export function EgoOkCounselPointSectionHeading({
  scaleId,
  compact = false,
  hideReturnLink = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
  /** 부정성·속마음 탭 — 복귀는 분석 카드 타이틀 행으로 이동 */
  hideReturnLink?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
      {hideReturnLink ? null : (
        <EgoOkScaleAnalysisShortcutLink scaleId={scaleId} compact={compact} />
      )}
    </div>
  );
}
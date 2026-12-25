'use client';

import { EgoOkScaleAnalysisShortcutLink } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import { EgoOkReportInsightSectionLabel } from '@/components/tests/egoOk/egoOkReportReadable';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 속마음·부정성 — 상담 포인트 제목 우측에 (○○ 자아 돌아가기) */
export function EgoOkCounselPointSectionHeading({
  scaleId,
  compact = false,
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
      <EgoOkScaleAnalysisShortcutLink scaleId={scaleId} compact={compact} />
    </div>
  );
}
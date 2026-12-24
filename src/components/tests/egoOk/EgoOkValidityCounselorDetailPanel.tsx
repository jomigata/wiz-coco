'use client';

import { EgoOkValidityEvidenceParts } from '@/components/tests/egoOk/EgoOkValidityEvidenceBody';
import {
  VALIDITY_SCALE_CRITERIA_LABEL,
  type ValidityCounselorScaleDetail,
} from '@/lib/egoOkValidityCounselorDetail';
import type { ValidityScaleEvidenceBlock } from '@/lib/egoOkValidityDisplay';
const COUNSELOR_EVIDENCE_HEADINGS = new Set(['검사 구성', '이번 결과', '해석']);

function counselorEvidenceBlocks(blocks: ValidityScaleEvidenceBlock[]): ValidityScaleEvidenceBlock[] {
  return blocks.filter((block) => COUNSELOR_EVIDENCE_HEADINGS.has(block.heading));
}

/** 지표별 요약 행 바로 아래에 붙는 상담사용 타당도 상세 */
export function EgoOkValidityCounselorInlineDetail({
  detail,
}: {
  detail: ValidityCounselorScaleDetail;
}) {
  const { row } = detail;

  return (
    <article
      id={`validity-detail-${row.id}`}
      className="scroll-mt-24 rounded-lg border border-sky-400/35 bg-sky-950/25 px-2.5 py-2.5 ring-1 ring-sky-400/20 sm:px-3 sm:py-3"
    >
      <p className="mb-2 text-xs leading-snug text-slate-400 sm:text-sm">
        <span className="font-semibold text-sky-200/90">{detail.fullLabel}</span>
        <span className="text-slate-500">{VALIDITY_SCALE_CRITERIA_LABEL}</span>
        {detail.scoringDetailLine}
      </p>

      <div className="space-y-3">
        <div className="space-y-2">
          {counselorEvidenceBlocks(row.evidence).map((block) => (
            <div key={block.heading} className="rounded-lg bg-white/[0.04] px-2.5 py-2 ring-1 ring-white/10">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs">
                {block.heading}
              </p>
              <p className="text-xs leading-relaxed sm:text-sm">
                <EgoOkValidityEvidenceParts parts={block.parts} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
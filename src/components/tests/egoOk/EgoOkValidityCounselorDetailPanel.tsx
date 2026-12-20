'use client';

import { EgoOkValidityEvidenceParts } from '@/components/tests/egoOk/EgoOkValidityEvidenceBody';
import type { ValidityCounselorScaleDetail } from '@/lib/egoOkValidityCounselorDetail';
import type { ValidityScaleEvidenceBlock } from '@/lib/egoOkValidityDisplay';
import type { ReactNode } from 'react';

const COUNSELOR_EVIDENCE_HEADINGS = new Set(['검사 구성', '이번 결과', '해석']);

function counselorEvidenceBlocks(blocks: ValidityScaleEvidenceBlock[]): ValidityScaleEvidenceBlock[] {
  return blocks.filter((block) => COUNSELOR_EVIDENCE_HEADINGS.has(block.heading));
}

function DetailBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-semibold tracking-wide text-slate-400 sm:text-[11px]">{title}</p>
      {children}
    </div>
  );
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
      <p className="mb-2 text-[10px] leading-snug text-slate-400 sm:text-[11px]">
        <span className="font-semibold text-sky-200/90">{detail.fullLabel}</span>
        <span className="text-slate-500"> · </span>
        {detail.scoringDetailLine}
      </p>

      <div className="space-y-3">
        <div className="space-y-2">
          {counselorEvidenceBlocks(row.evidence).map((block) => (
            <div key={block.heading} className="rounded-lg bg-white/[0.04] px-2.5 py-2 ring-1 ring-white/10">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {block.heading}
              </p>
              <p className="text-[11px] leading-relaxed sm:text-xs">
                <EgoOkValidityEvidenceParts parts={block.parts} />
              </p>
            </div>
          ))}
        </div>

        {detail.itemRows.length > 0 ? (
          <DetailBlock title={`관련 문항 (${detail.itemRows.length}개)`}>
            <ul className="divide-y divide-white/10 rounded-lg border border-white/10">
              {detail.itemRows.map((item) => (
                <li key={item.no} className="space-y-1 px-2.5 py-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-[10px] font-bold text-sky-200">문항 {item.no}</span>
                    <span className="text-[9px] text-slate-500">{item.scaleType}</span>
                    {item.answerRaw != null ? (
                      <span className="text-[10px] tabular-nums text-slate-300">
                        선택 {item.answerRaw}번 · 반영 {item.answerPoints}점
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500">응답 기록 없음</span>
                    )}
                    {item.flagged ? (
                      <span className="rounded bg-amber-500/20 px-1 py-px text-[9px] font-semibold text-amber-200 ring-1 ring-amber-400/30">
                        기준 해당
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] leading-snug text-slate-200">{item.text}</p>
                </li>
              ))}
            </ul>
          </DetailBlock>
        ) : null}

        {detail.vrinPairs.length > 0 ? (
          <DetailBlock title={`VRIN 대립 쌍 (${detail.vrinPairs.length}쌍 · 본문항 10개)`}>
            <ul className="space-y-2">
              {detail.vrinPairs.map((pair) => (
                <li
                  key={`${pair.a}-${pair.b}`}
                  className="rounded-lg border border-white/10 bg-black/15 px-2.5 py-2"
                >
                  <p className="text-[10px] font-semibold text-violet-200">{pair.theme}</p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {pair.mismatch ? (
                      <span className="font-semibold text-amber-300">불일치</span>
                    ) : (
                      <span className="font-semibold text-emerald-300">일치</span>
                    )}
                    {pair.answerA != null && pair.answerB != null
                      ? ` · ${pair.a}번(${pair.answerA}점) ↔ ${pair.b}번(${pair.answerB}점)`
                      : null}
                  </p>
                  <p className="mt-1 text-[10px] leading-snug text-slate-300">
                    <span className="text-slate-500">{pair.a}.</span> {pair.aText}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-300">
                    <span className="text-slate-500">{pair.b}.</span> {pair.bText}
                  </p>
                </li>
              ))}
            </ul>
          </DetailBlock>
        ) : null}
      </div>
    </article>
  );
}
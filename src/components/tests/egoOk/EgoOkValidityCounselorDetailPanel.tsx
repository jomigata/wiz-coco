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
      <p className="mb-1.5 text-xs font-semibold tracking-wide text-slate-400 sm:text-sm">{title}</p>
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
      <p className="mb-2 text-xs leading-snug text-slate-400 sm:text-sm">
        <span className="font-semibold text-sky-200/90">{detail.fullLabel}</span>
        <span className="text-slate-500"> · </span>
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

        {detail.itemRows.length > 0 ? (
          <DetailBlock title={`관련 문항 (${detail.itemRows.length}개)`}>
            <ul className="divide-y divide-white/10 rounded-lg border border-white/10">
              {detail.itemRows.map((item) => (
                <li key={item.no} className="space-y-1 px-2.5 py-2">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                    <span className="text-xs font-bold text-sky-200 sm:text-[13px]">문항 {item.no}</span>
                    {item.answerChoiceLabel != null ? (
                      <>
                        <span className="text-xs font-semibold tabular-nums text-white sm:text-[13px]">
                          선택 {item.answerChoiceLabel}
                        </span>
                        <span className="text-xs text-slate-500" aria-hidden>
                          ·
                        </span>
                        <span className="text-xs text-slate-400 sm:text-[13px]">
                          기준 <span className="text-slate-300">{item.criterionRule}</span>
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ring-1 sm:text-[11px] ${
                            item.withinCriterion
                              ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/35'
                              : 'bg-amber-500/20 text-amber-100 ring-amber-400/35'
                          }`}
                        >
                          {item.withinCriterion ? '적합' : '부적합 해당'}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 sm:text-[13px]">응답 기록 없음</span>
                    )}
                  </div>
                  <p className="text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">{item.text}</p>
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
                  <p className="text-xs font-semibold text-violet-200 sm:text-sm">{pair.theme}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-[13px]">
                      {pair.answerA != null && pair.answerB != null ? (
                        <>
                          <span className="tabular-nums text-slate-300">
                            {pair.a}번 선택 {pair.answerA}점 · {pair.b}번 선택 {pair.answerB}점
                          </span>
                          <span className="text-slate-500" aria-hidden>
                            ·
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-500">응답 기록 없음</span>
                      )}
                      <span className="text-slate-400">
                        기준 <span className="text-slate-300">양쪽 모두 4점 이상이면 불일치</span>
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ring-1 sm:text-[11px] ${
                          pair.mismatch
                            ? 'bg-amber-500/20 text-amber-100 ring-amber-400/35'
                            : 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/35'
                        }`}
                      >
                        {pair.mismatch ? '불일치' : '일치'}
                      </span>
                    </div>
                  <p className="mt-1 text-xs leading-snug text-slate-300 sm:text-sm sm:leading-relaxed">
                    <span className="text-slate-500">{pair.a}.</span> {pair.aText}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-300 sm:text-sm sm:leading-relaxed">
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
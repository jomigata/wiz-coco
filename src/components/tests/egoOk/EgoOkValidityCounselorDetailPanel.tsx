'use client';

import { EgoOkValidityEvidenceParts } from '@/components/tests/egoOk/EgoOkValidityEvidenceBody';
import {
  buildValidityCounselorScaleDetails,
  type ValidityCounselorScaleDetail,
} from '@/lib/egoOkValidityCounselorDetail';
import type { ValidityScaleId } from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile } from '@/lib/egoOkValidity';
import { egoOkValidityStatusPillClass } from '@/lib/egoOkValidityStatusStyle';
import { forwardRef, useMemo, type ReactNode } from 'react';

function statusKo(status: 'normal' | 'caution' | 'invalid'): string {
  if (status === 'normal') return '정상';
  if (status === 'caution') return '주의';
  return '무효';
}

function DetailBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-semibold tracking-wide text-slate-400 sm:text-[11px]">{title}</p>
      {children}
    </div>
  );
}

function DetailCard({
  detail,
  expanded,
  onToggle,
}: {
  detail: ValidityCounselorScaleDetail;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { row } = detail;
  return (
    <article
      id={`validity-detail-${row.id}`}
      className={`scroll-mt-24 rounded-xl border bg-black/20 transition-colors ${
        expanded ? 'border-sky-400/45 ring-1 ring-sky-400/25' : 'border-white/10'
      }`}
    >
      <button
        type="button"
        className="flex w-full items-start gap-2 px-3 py-2.5 text-left sm:px-3.5 sm:py-3"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span className="mt-0.5 text-xs font-bold text-sky-200/90">{row.shortLabel}</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-white sm:text-sm">{detail.fullLabel}</p>
          <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[11px]">
            채점 요약: {detail.scoringDetailLine}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-md px-1.5 py-px text-[10px] font-bold ring-1 ${egoOkValidityStatusPillClass(row.status)}`}
        >
          {statusKo(row.status)}
        </span>
      </button>

      {expanded ? (
        <div className="space-y-3 border-t border-white/10 px-3 pb-3 pt-2.5 sm:px-3.5 sm:pb-3.5">
          <p className="text-[11px] leading-relaxed text-slate-300 sm:text-xs">{detail.bankOverview}</p>

          <div className="space-y-2">
            {row.evidence.map((block) => (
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

          {detail.counselorNote ? (
            <DetailBlock title="상담 시 참고">
              <p className="text-[11px] leading-relaxed text-slate-200 sm:text-xs">{detail.counselorNote}</p>
            </DetailBlock>
          ) : null}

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
                          응답 {item.answerRaw}점 (척도 {item.answerPoints}점)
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
                    {item.flagNote ? (
                      <p className="text-[10px] text-amber-200/90">{item.flagNote}</p>
                    ) : null}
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
      ) : null}
    </article>
  );
}

type EgoOkValidityCounselorDetailPanelProps = {
  validity: EgoOkValidityProfile;
  answers?: Record<string, number>;
  openScaleId: ValidityScaleId | null;
  onOpenScaleId: (id: ValidityScaleId | null) => void;
};

const EgoOkValidityCounselorDetailPanel = forwardRef<HTMLDivElement, EgoOkValidityCounselorDetailPanelProps>(
  function EgoOkValidityCounselorDetailPanel(
    { validity, answers, openScaleId, onOpenScaleId },
    ref,
  ) {
    const details = useMemo(
      () => buildValidityCounselorScaleDetails(validity, answers),
      [validity, answers],
    );

    return (
      <div ref={ref} className="scroll-mt-20 space-y-2">
        <header className="mb-1">
          <h3 className="text-sm font-bold tracking-tight text-slate-100 sm:text-base">
            지표 상세 (상담사)
          </h3>
          <p className="mt-0.5 text-[10px] leading-snug text-slate-500 sm:text-[11px]">
            채점 기준·문항 구성·이번 응답·VRIN 쌍을 확인합니다. 위 요약의 「상세보기」를 누르면 해당
            지표가 펼쳐집니다.
          </p>
        </header>
        <div className="space-y-2">
          {details.map((detail) => (
            <DetailCard
              key={detail.row.id}
              detail={detail}
              expanded={openScaleId === detail.row.id}
              onToggle={() =>
                onOpenScaleId(openScaleId === detail.row.id ? null : detail.row.id)
              }
            />
          ))}
        </div>
      </div>
    );
  },
);

export default EgoOkValidityCounselorDetailPanel;
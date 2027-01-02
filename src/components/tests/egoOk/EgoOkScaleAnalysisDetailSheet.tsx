'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { EgoOkInnerMindEgoDetailSections } from '@/components/tests/egoOk/EgoOkInnerMindPanel';
import { EgoOkPolarityEgoDetailSections } from '@/components/tests/egoOk/EgoOkEgogramPolarityPanel';
import { useEgoOkReportTabNav } from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import { buildInnerMindAnalysisRows, buildInnerMindPairs } from '@/lib/egoOkInnerMind';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';

export type EgoOkScaleAnalysisSheetTarget = {
  tab: 'polarity' | 'inner';
  scaleId: EgoScaleId;
};

const POLARITY_ORDER: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function polarityRowIndex(scaleId: EgoScaleId): number {
  const i = POLARITY_ORDER.indexOf(scaleId);
  return i >= 0 ? i : 0;
}

export function EgoOkScaleAnalysisDetailSheet({
  target,
  report,
  onClose,
}: {
  target: EgoOkScaleAnalysisSheetTarget | null;
  report: EgoOkReport;
  onClose: () => void;
}) {
  const tabNav = useEgoOkReportTabNav();

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, target]);

  if (!target || typeof document === 'undefined') return null;

  const scale = report.egogram.find((s) => s.id === target.scaleId);
  if (!scale) return null;

  const polarityRow = buildEgogramPolarityRows(report.egogram).find((r) => r.id === target.scaleId);
  const innerMindRow =
    target.scaleId === 'A'
      ? null
      : buildInnerMindAnalysisRows(buildInnerMindPairs(report.egogram, report.okgram)).find(
          (r) => r.egoId === target.scaleId,
        ) ?? null;

  const title =
    target.tab === 'polarity'
      ? `부정성 — ${target.scaleId} ${EGO_ENERGY_DISPLAY_NAMES[target.scaleId]}`
      : innerMindRow
        ? `속마음 — ${innerMindRow.egoShort} ${innerMindRow.egoLabel} ↔ ${innerMindRow.okShort}`
        : `속마음 — ${target.scaleId}`;

  const openFullTab = () => {
    onClose();
    tabNav?.openAnalysisDetail(target.tab, target.scaleId);
  };

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]"
        aria-label="상세 창 닫기"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        aria-labelledby="ego-ok-scale-analysis-sheet-title"
        className="relative flex max-h-[min(90vh,820px)] w-full max-w-xl flex-col rounded-t-2xl border border-white/15 bg-gradient-to-b from-slate-900 to-slate-950 shadow-2xl ring-1 ring-white/10 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 border-b border-white/10 px-4 pb-3 pt-3 sm:px-5 sm:pt-4">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {target.tab === 'polarity' ? '부정성 상세' : '속마음 상세'}
              </p>
              <h2
                id="ego-ok-scale-analysis-sheet-title"
                className="mt-0.5 text-base font-semibold leading-snug text-white sm:text-lg"
              >
                {title}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {target.scaleId} 요약 화면에서 열림 — 다른 자아 목록 없이 이 블록만 표시합니다.
              </p>
            </div>
            <button
              type="button"
              className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
              onClick={onClose}
            >
              닫기
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {target.tab === 'polarity' && polarityRow ? (
            <EgoOkPolarityEgoDetailSections
              scaleId={target.scaleId}
              scale={scale}
              report={report}
              polarityRow={polarityRow}
              polarityRowIndex={polarityRowIndex(target.scaleId)}
              compact
              showCounselMetricChart={false}
            />
          ) : null}
          {target.tab === 'inner' && innerMindRow ? (
            <div className="space-y-3">
              <EgoOkInnerMindEgoDetailSections
                row={innerMindRow}
                index={polarityRowIndex(target.scaleId)}
                compact
                showCounselMetricChart={false}
              />
            </div>
          ) : null}
          {target.tab === 'inner' && !innerMindRow ? (
            <p className="text-sm text-slate-300">이 자아에는 속마음 쌍 데이터가 없습니다.</p>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-white/10 px-4 py-3 sm:px-5">
          {tabNav ? (
            <button
              type="button"
              className="text-xs text-slate-400 underline decoration-slate-500/60 underline-offset-2 hover:text-slate-200"
              onClick={openFullTab}
            >
              {target.tab === 'polarity' ? '부정성' : '속마음'} 탭에서 전체 자아 목록 보기
            </button>
          ) : (
            <p className="text-xs text-slate-500">닫으면 요약 화면으로 돌아갑니다.</p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
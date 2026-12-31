'use client';

import type { ReactNode } from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

/** 인쇄 실행 바가 보일 때만 하단 여백 */
export function EgoOkReportPrintBottomPadding({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ctx = useEgoOkReportBlockPrintOptional();
  const pad = ctx && (ctx.selectedCount > 0 || ctx.printing) ? 'pb-24' : '';
  return <div className={[className, pad].filter(Boolean).join(' ')}>{children}</div>;
}

/** 속마음 등 — 프린터 아이콘 1개 이상 선택 시 하단 인쇄 실행 */
export function EgoOkReportPrintExecuteBar() {
  const ctx = useEgoOkReportBlockPrintOptional();
  if (!ctx) return null;

  const { selectedCount, clearAllSelections, printSelected, printing, reportLabel } = ctx;
  if (selectedCount === 0 && !printing) return null;

  const disabled = printing;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex justify-center px-3 pb-3 pt-2 sm:px-4 sm:pb-4"
      data-ego-ok-no-print
      role="region"
      aria-label="인쇄 실행"
    >
      <div className="pointer-events-auto flex w-full max-w-[753px] items-center justify-between gap-3 rounded-xl border border-sky-400/35 bg-slate-950/92 px-3 py-2.5 shadow-lg shadow-black/40 ring-1 ring-sky-500/25 backdrop-blur-md sm:px-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-sky-200/95">{reportLabel} 인쇄</p>
          <p className="text-[11px] leading-snug text-slate-400 sm:text-xs">
            프린터 아이콘으로 블록을 고른 뒤 실행 · PDF는 인쇄 창에서 저장
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={disabled || selectedCount === 0}
            onClick={clearAllSelections}
            className={`rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm ${
              disabled || selectedCount === 0
                ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                : 'border border-white/20 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            취소
          </button>
          <button
            type="button"
            disabled={disabled || selectedCount === 0}
            onClick={printSelected}
            className={`rounded-lg px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
              disabled || selectedCount === 0
                ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                : 'border border-sky-400/50 bg-sky-500/25 text-sky-50 hover:bg-sky-500/35'
            }`}
          >
            {printing ? '인쇄 준비…' : `인쇄 실행${selectedCount > 0 ? ` (${selectedCount})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
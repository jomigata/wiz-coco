'use client';

import type { ReactNode } from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

function usePrintBarVisible() {
  const ctx = useEgoOkReportBlockPrintOptional();
  if (!ctx) return { ctx: null, visible: false };
  const visible =
    ctx.printing || ctx.selectedCount > 0 || ctx.registeredBlockCount > 0;
  return { ctx, visible };
}

/** 인쇄 실행 바가 보일 때만 하단 여백 */
export function EgoOkReportPrintBottomPadding({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const { visible } = usePrintBarVisible();
  const pad = visible ? 'pb-24' : '';
  return <div className={[className, pad].filter(Boolean).join(' ')}>{children}</div>;
}

/** 속마음 등 — 하단 인쇄 실행 */
export function EgoOkReportPrintExecuteBar() {
  const { ctx, visible } = usePrintBarVisible();
  if (!ctx || !visible) return null;

  const {
    selectedCount,
    clearAllSelections,
    printSelected,
    printAll,
    printing,
    reportLabel,
    registeredBlockCount,
  } = ctx;
  const disabled = printing;
  const canPrintAll = registeredBlockCount > 0;
  const canPrintSelected = selectedCount > 0;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex justify-center px-3 pb-3 pt-2 sm:px-4 sm:pb-4"
      data-ego-ok-no-print
      role="region"
      aria-label="인쇄 실행"
    >
      <div className="pointer-events-auto flex w-full max-w-[753px] items-center gap-2 rounded-xl border border-sky-400/35 bg-slate-950/92 px-3 py-2.5 shadow-lg shadow-black/40 ring-1 ring-sky-500/25 backdrop-blur-md sm:gap-3 sm:px-4">
        <button
          type="button"
          disabled={disabled || !canPrintAll}
          onClick={printAll}
          className={`shrink-0 rounded-lg px-2.5 py-2 text-xs font-semibold sm:px-3 sm:text-sm ${
            disabled || !canPrintAll
              ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
              : 'border border-violet-400/45 bg-violet-500/20 text-violet-100 hover:bg-violet-500/30'
          }`}
        >
          {printing ? '인쇄 준비…' : '전체 인쇄실행'}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-sky-200/95">{reportLabel} · 선택 인쇄</p>
          <p className="text-[11px] leading-snug text-slate-400 sm:text-xs">
            프린터 아이콘으로 고른 블록만 출력 · PDF는 인쇄 창에서 저장
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={disabled || !canPrintSelected}
            onClick={clearAllSelections}
            className={`rounded-lg px-3 py-2 text-xs font-semibold sm:text-sm ${
              disabled || !canPrintSelected
                ? 'cursor-not-allowed border border-rose-900/40 bg-rose-950/20 text-rose-900/50'
                : 'border border-rose-400/55 bg-rose-600/25 text-rose-50 hover:bg-rose-600/40'
            }`}
          >
            취소
          </button>
          <button
            type="button"
            disabled={disabled || !canPrintSelected}
            onClick={printSelected}
            className={`rounded-lg px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
              disabled || !canPrintSelected
                ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                : 'border border-sky-400/50 bg-sky-500/25 text-sky-50 hover:bg-sky-500/35'
            }`}
          >
            {printing
              ? '인쇄 준비…'
              : `선택 인쇄실행${selectedCount > 0 ? ` (${selectedCount})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useCallback, type MouseEvent, type SyntheticEvent } from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

function PrinterIcon() {
  return (
    <svg
      className="h-4 w-4 text-slate-400"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.75}
      fill="transparent"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V9m-12 0h12m-12 0A2.5 2.5 0 0 0 3.5 11.5v5A1.5 1.5 0 0 0 5 18h1.5V21h11V18H19a1.5 1.5 0 0 0 1.5-1.5v-5A2.5 2.5 0 0 0 18 9m-7.5 9h3"
      />
    </svg>
  );
}

/** 선택 목록 없이 바로 인쇄 (속마음 전체 / 실천 주제 블록 등) */
export function EgoOkReportPrintImmediateButton({
  mode,
  blockId,
  compact = false,
  ariaLabel,
  className = '',
  onBeforePrint,
  onPrint,
}: {
  mode?: 'all' | 'block';
  blockId?: string;
  compact?: boolean;
  ariaLabel: string;
  className?: string;
  onBeforePrint?: () => void;
  /** block/all 대신 선택·인쇄 등 커스텀 동작 */
  onPrint?: () => void;
}) {
  const ctx = useEgoOkReportBlockPrintOptional();

  const stop = useCallback((event: SyntheticEvent) => {
    event.stopPropagation();
    event.preventDefault();
  }, []);

  const handleClick = useCallback(
    (event: MouseEvent) => {
      stop(event);
      onBeforePrint?.();
      if (onPrint) {
        onPrint();
        return;
      }
      if (!ctx) return;
      if (mode === 'all') ctx.printAll();
      else if (blockId) ctx.printBlockNow(blockId);
    },
    [blockId, ctx, mode, onBeforePrint, onPrint, stop],
  );

  if (!ctx) return null;
  if (!onPrint && mode === 'block' && !blockId) return null;

  const pad = compact ? 'p-1' : 'p-1.5';

  return (
    <button
      type="button"
      data-ego-ok-no-print
      aria-label={ariaLabel}
      title={ariaLabel}
      disabled={ctx.printing}
      onClick={handleClick}
      onPointerDown={stop}
      onMouseDown={stop}
      className={`relative z-[200] inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-white/[0.04] transition-colors hover:border-sky-400/35 hover:bg-sky-500/10 disabled:cursor-not-allowed disabled:opacity-50 ${pad} ${className}`.trim()}
    >
      <PrinterIcon />
    </button>
  );
}
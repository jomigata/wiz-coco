'use client';

import { useCallback } from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

function PrinterIcon({ active }: { active: boolean }) {
  const tone = active ? 'text-sky-50' : 'text-slate-400';
  const fill = active ? 'fill-sky-400/90' : 'fill-transparent';
  return (
    <svg
      className={`h-4 w-4 ${tone} ${fill}`}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.75}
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

export function EgoOkReportBlockPrintButton({
  blockId,
  compact = false,
  className = '',
  onBeforeToggle,
}: {
  blockId: string;
  compact?: boolean;
  className?: string;
  /** 인쇄 선택 전 (예: 상세 패널 펼치기) */
  onBeforeToggle?: () => void;
}) {
  const ctx = useEgoOkReportBlockPrintOptional();
  const active = ctx?.isSelected(blockId) ?? false;

  const stop = useCallback((event: React.SyntheticEvent) => {
    event.stopPropagation();
    event.preventDefault();
  }, []);

  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      stop(event);
      onBeforeToggle?.();
      ctx?.toggleBlock(blockId);
    },
    [blockId, ctx, onBeforeToggle, stop],
  );

  if (!ctx) return null;

  const pad = compact ? 'p-1' : 'p-1.5';

  return (
    <button
      type="button"
      data-ego-ok-no-print
      aria-label={active ? '인쇄 목록에서 제외' : '인쇄 목록에 추가'}
      aria-pressed={active}
      title={active ? '선택됨 — 하단 「인쇄 실행」으로 출력' : '선택 — 여러 블록 선택 가능'}
      onClick={handleClick}
      onPointerDown={stop}
      onMouseDown={stop}
      className={`relative z-[200] inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${pad} ${
        active
          ? 'border-sky-400/70 bg-sky-500/25 shadow-sm shadow-sky-500/20 ring-1 ring-sky-400/40'
          : 'border-white/10 bg-white/[0.04] hover:border-sky-400/35 hover:bg-sky-500/10'
      } ${className}`.trim()}
    >
      <PrinterIcon active={active} />
    </button>
  );
}
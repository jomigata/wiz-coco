'use client';

import { useCallback, useState } from 'react';
import { printEgoOkReportDomBlock } from '@/lib/egoOkReportBlockPrint';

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
  title,
  subtitle,
  getRoot,
  compact = false,
  className = '',
}: {
  title: string;
  subtitle?: string;
  getRoot: () => HTMLElement | null;
  compact?: boolean;
  className?: string;
}) {
  const [active, setActive] = useState(false);

  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      const root = getRoot();
      if (!root) return;
      setActive(true);
      printEgoOkReportDomBlock(root, { title, subtitle }, () => setActive(false));
    },
    [getRoot, subtitle, title],
  );

  const pad = compact ? 'p-1' : 'p-1.5';

  return (
    <button
      type="button"
      data-ego-ok-no-print
      aria-label={active ? '인쇄 선택됨 · 이 블록 인쇄' : '이 블록 인쇄 (PDF 저장 가능)'}
      aria-pressed={active}
      title="이 블록만 인쇄 (PDF는 인쇄 대화상자에서 저장)"
      onClick={handleClick}
      className={`inline-flex shrink-0 items-center justify-center rounded-md border transition-colors ${pad} ${
        active
          ? 'border-sky-400/70 bg-sky-500/25 shadow-sm shadow-sky-500/20 ring-1 ring-sky-400/40'
          : 'border-white/10 bg-white/[0.04] hover:border-sky-400/35 hover:bg-sky-500/10'
      } ${className}`.trim()}
    >
      <PrinterIcon active={active} />
    </button>
  );
}
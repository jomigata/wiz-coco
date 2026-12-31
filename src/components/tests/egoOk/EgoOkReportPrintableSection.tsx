'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { EgoOkReportBlockPrintButton } from '@/components/tests/egoOk/EgoOkReportBlockPrintButton';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

function useRegisterPrintBlock(
  blockId: string,
  printTitle: string,
  printSubtitle: string | undefined,
  rootRef: React.RefObject<HTMLElement | null>,
) {
  const ctx = useEgoOkReportBlockPrintOptional();
  useLayoutEffect(() => {
    if (!ctx) return;
    ctx.registerBlock({
      id: blockId,
      title: printTitle,
      subtitle: printSubtitle,
      getRoot: () => rootRef.current,
    });
    return () => ctx.unregisterBlock(blockId);
  }, [blockId, ctx, printSubtitle, printTitle, rootRef]);
}

/** 속마음 등 — 섹션 헤더 우측 인쇄 선택 + 블록 단위 인쇄 영역 */
export function EgoOkReportPrintableSection({
  blockId,
  printTitle,
  printSubtitle,
  heading,
  children,
  className = '',
  contentClassName = '',
  compact = false,
}: {
  blockId: string;
  printTitle: string;
  printSubtitle?: string;
  heading?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);

  return (
    <div ref={rootRef} className={className} data-ego-ok-print-block>
      {heading ? (
        <div className="mb-0 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">{heading}</div>
          <EgoOkReportBlockPrintButton blockId={blockId} compact={compact} />
        </div>
      ) : null}
      <div className={heading ? `mt-1.5 ${contentClassName}` : contentClassName}>{children}</div>
    </div>
  );
}

export function EgoOkReportPrintableOverlay({
  blockId,
  printTitle,
  printSubtitle,
  children,
  className = '',
  compact = false,
  preserveChartColors = false,
}: {
  blockId: string;
  printTitle: string;
  printSubtitle?: string;
  children: ReactNode;
  className?: string;
  compact?: boolean;
  /** 차트·막대 색 그대로 인쇄 */
  preserveChartColors?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      data-ego-ok-print-block
      {...(preserveChartColors ? { 'data-ego-ok-print-preserve-colors': 'true' } : {})}
    >
      <div className="pointer-events-none absolute right-1 top-1 z-20 sm:right-2 sm:top-2">
        <div className="pointer-events-auto">
          <EgoOkReportBlockPrintButton blockId={blockId} compact={compact} />
        </div>
      </div>
      {children}
    </div>
  );
}
'use client';

import { useRef, type ReactNode } from 'react';
import { EgoOkReportBlockPrintButton } from '@/components/tests/egoOk/EgoOkReportBlockPrintButton';

/** 속마음 등 — 섹션 헤더 우측 인쇄 + 블록 단위 인쇄 영역 */
export function EgoOkReportPrintableSection({
  printTitle,
  printSubtitle,
  heading,
  children,
  className = '',
  contentClassName = '',
  compact = false,
}: {
  printTitle: string;
  printSubtitle?: string;
  heading?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={rootRef} className={className} data-ego-ok-print-block>
      {heading ? (
        <div className="mb-0 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">{heading}</div>
          <EgoOkReportBlockPrintButton
            title={printTitle}
            subtitle={printSubtitle}
            getRoot={() => rootRef.current}
            compact={compact}
          />
        </div>
      ) : null}
      <div className={heading ? `mt-1.5 ${contentClassName}` : contentClassName}>{children}</div>
    </div>
  );
}

export function EgoOkReportPrintableOverlay({
  printTitle,
  printSubtitle,
  children,
  className = '',
  compact = false,
}: {
  printTitle: string;
  printSubtitle?: string;
  children: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={rootRef} className={`relative ${className}`} data-ego-ok-print-block>
      <div className="pointer-events-none absolute right-1 top-1 z-20 sm:right-2 sm:top-2">
        <div className="pointer-events-auto">
          <EgoOkReportBlockPrintButton
            title={printTitle}
            subtitle={printSubtitle}
            getRoot={() => rootRef.current}
            compact={compact}
          />
        </div>
      </div>
      {children}
    </div>
  );
}
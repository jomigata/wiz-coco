'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { EgoOkReportBlockPrintButton } from '@/components/tests/egoOk/EgoOkReportBlockPrintButton';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

const PRINT_BTN_WRAP = 'relative z-[200] shrink-0';

function useRegisterPrintBlock(
  blockId: string,
  printTitle: string,
  printSubtitle: string | undefined,
  rootRef: React.RefObject<HTMLElement | null>,
) {
  const registerBlock = useEgoOkReportBlockPrintOptional()?.registerBlock;
  const unregisterBlock = useEgoOkReportBlockPrintOptional()?.unregisterBlock;
  useLayoutEffect(() => {
    if (!registerBlock || !unregisterBlock) return;
    registerBlock({
      id: blockId,
      title: printTitle,
      subtitle: printSubtitle,
      getRoot: () => rootRef.current,
    });
    return () => unregisterBlock(blockId);
  }, [blockId, printSubtitle, printTitle, registerBlock, unregisterBlock, rootRef]);
}

/** 상위 블록 인쇄 시 — 미선택 하위 섹션은 인쇄 클론에서만 제외 (화면에는 유지) */
export function useEgoOkPrintExcludeWhenDeselected(
  blockId: string,
  rootRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const isSelected = useEgoOkReportBlockPrintOptional()?.isSelected;
  const selected = isSelected?.(blockId) ?? false;
  useLayoutEffect(() => {
    if (!enabled) return;
    const el = rootRef.current;
    if (!el) return;
    if (selected) el.removeAttribute('data-ego-ok-print-exclude');
    else el.setAttribute('data-ego-ok-print-exclude', 'true');
  }, [blockId, enabled, selected, rootRef]);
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
  syncExcludeAttribute = false,
  hidePrintButton = false,
}: {
  blockId: string;
  printTitle: string;
  printSubtitle?: string;
  heading?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  compact?: boolean;
  syncExcludeAttribute?: boolean;
  hidePrintButton?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);
  useEgoOkPrintExcludeWhenDeselected(blockId, rootRef, syncExcludeAttribute);

  return (
    <div
      ref={rootRef}
      className={className}
      data-ego-ok-print-block
      data-ego-ok-print-screen-fidelity
      data-ego-ok-print-section={blockId}
    >
      {heading ? (
        <div className="mb-0 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">{heading}</div>
          {hidePrintButton ? null : (
            <div className={PRINT_BTN_WRAP}>
              <EgoOkReportBlockPrintButton blockId={blockId} compact={compact} />
            </div>
          )}
        </div>
      ) : null}
      <div className={heading ? `mt-1.5 ${contentClassName}` : contentClassName}>{children}</div>
    </div>
  );
}

/** 인쇄 등록만 — 버튼은 제목 행 등 원하는 위치에 별도 배치 */
export function EgoOkReportPrintableRoot({
  blockId,
  printTitle,
  printSubtitle,
  children,
  className = '',
  preserveChartColors = false,
}: {
  blockId: string;
  printTitle: string;
  printSubtitle?: string;
  children: ReactNode;
  className?: string;
  preserveChartColors?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);

  return (
    <div
      ref={rootRef}
      className={className}
      data-ego-ok-print-block
      data-ego-ok-print-screen-fidelity
      {...(preserveChartColors ? { 'data-ego-ok-print-preserve-colors': 'true' } : {})}
    >
      {children}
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
  preserveChartColors?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      data-ego-ok-print-block
      data-ego-ok-print-screen-fidelity
      {...(preserveChartColors ? { 'data-ego-ok-print-preserve-colors': 'true' } : {})}
    >
      <div className={`absolute right-1 top-1 sm:right-2 sm:top-2 ${PRINT_BTN_WRAP}`} data-ego-ok-no-print>
        <EgoOkReportBlockPrintButton blockId={blockId} compact={compact} />
      </div>
      {children}
    </div>
  );
}
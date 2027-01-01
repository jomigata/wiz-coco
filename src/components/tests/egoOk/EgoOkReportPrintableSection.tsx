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

export type EgoOkPrintExcludeTrimOptions = {
  /** 대표(내담자 자율치료 등) 인쇄 id */
  parentId?: string;
  /** 같은 카드 안 형제 하위 블록 id */
  scopeSiblingIds?: string[];
  /** 인쇄 선택 중 미선택 블록을 화면에서도 접어 카드 테두리 높이 맞춤 */
  collapseWhenDeselected?: boolean;
};

/** 상위 블록 인쇄 시 — 미선택 하위 섹션 제외 */
export function useEgoOkPrintExcludeWhenDeselected(
  blockId: string,
  rootRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  trim?: EgoOkPrintExcludeTrimOptions,
) {
  const ctx = useEgoOkReportBlockPrintOptional();
  const selected = ctx?.isSelected(blockId) ?? false;
  const parentSelected = trim?.parentId ? (ctx?.isSelected(trim.parentId) ?? false) : false;
  const anySiblingSelected =
    trim?.scopeSiblingIds?.some((id) => ctx?.isSelected(id)) ?? false;
  const trimUi =
    Boolean(trim?.collapseWhenDeselected) &&
    (parentSelected || anySiblingSelected || selected);

  useLayoutEffect(() => {
    if (!enabled) return;
    const el = rootRef.current;
    if (!el) return;
    if (selected) {
      el.removeAttribute('data-ego-ok-print-exclude');
      el.classList.remove('hidden');
    } else {
      el.setAttribute('data-ego-ok-print-exclude', 'true');
      if (trimUi) el.classList.add('hidden');
      else el.classList.remove('hidden');
    }
  }, [blockId, enabled, selected, trimUi, rootRef]);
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
  printTrimParentId,
  printTrimSiblingIds,
  collapseWhenDeselected = false,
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
  printTrimParentId?: string;
  printTrimSiblingIds?: string[];
  collapseWhenDeselected?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRegisterPrintBlock(blockId, printTitle, printSubtitle, rootRef);
  useEgoOkPrintExcludeWhenDeselected(blockId, rootRef, syncExcludeAttribute, {
    parentId: printTrimParentId,
    scopeSiblingIds: printTrimSiblingIds,
    collapseWhenDeselected,
  });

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
          <div className={PRINT_BTN_WRAP}>
            <EgoOkReportBlockPrintButton blockId={blockId} compact={compact} />
          </div>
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
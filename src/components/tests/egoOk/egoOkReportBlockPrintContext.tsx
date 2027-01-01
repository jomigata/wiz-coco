'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  printEgoOkReportDomBlocks,
  revealPrintAncestors,
  revealPrintSurfacesInSubtree,
} from '@/lib/egoOkReportBlockPrint';
import { sortPrintBlocksByDocumentOrder } from '@/lib/egoOkReportBlockPrintLayout';
import {
  applyParentChildPrintCascade,
  findPrintParentIdForChild,
  getChildPrintOverrideSet,
  type ParentChildPrintOverrides,
} from '@/lib/egoOkReportBlockPrintSelection';
import { filterSelectedBlockIdsForPrint } from '@/lib/egoOkTherapyPrintBlocks';

export type EgoOkReportPrintBlockMeta = {
  id: string;
  title: string;
  subtitle?: string;
  getRoot: () => HTMLElement | null;
  /** 전체·다중 인쇄 시 섹션 바깥 제목 생략 */
  omitSectionHeadingInBundle?: boolean;
  /** 단일 블록 즉시 인쇄 — h1 뒤에 붙일 부제(예: 내담자 자율치료) */
  documentHeadingSuffix?: string;
};

type Registry = Map<string, EgoOkReportPrintBlockMeta>;

type EgoOkReportBlockPrintContextValue = {
  reportLabel: string;
  setReportLabel: (label: string) => void;
  toggleBlock: (id: string) => void;
  selectBlock: (id: string, selected: boolean) => void;
  isSelected: (id: string) => boolean;
  registerBlock: (block: EgoOkReportPrintBlockMeta) => void;
  unregisterBlock: (id: string) => void;
  /** 대표 블록 선택 시 함께 토글할 하위 인쇄 id (접힘 여부와 무관) */
  registerParentChildren: (parentId: string, childIds: string[]) => void;
  unregisterParentChildren: (parentId: string) => void;
  selectedCount: number;
  clearAllSelections: () => void;
  printSelected: () => void;
  printAll: () => void;
  /** 인쇄 목록 없이 블록 하나 즉시 출력 */
  printBlockNow: (id: string) => void;
  printing: boolean;
  /** 현재 탭 등에 등록된 인쇄 블록 수 */
  registeredBlockCount: number;
};

const EgoOkReportBlockPrintContext = createContext<EgoOkReportBlockPrintContextValue | null>(null);

export function EgoOkReportBlockPrintProvider({
  reportLabel: initialReportLabel,
  children,
}: {
  reportLabel: string;
  children: ReactNode;
}) {
  const [reportLabel, setReportLabel] = useState(initialReportLabel);
  const registryRef = useRef<Registry>(new Map());
  const parentChildrenRef = useRef<Map<string, string[]>>(new Map());
  const childDeselectOverrideRef = useRef<ParentChildPrintOverrides>(new Map());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [printing, setPrinting] = useState(false);
  const [registryTick, setRegistryTick] = useState(0);

  const bumpRegistry = useCallback(() => {
    setRegistryTick((t) => t + 1);
  }, []);

  const registerBlock = useCallback((block: EgoOkReportPrintBlockMeta) => {
    registryRef.current.set(block.id, block);
    bumpRegistry();
    setSelectedIds((prev) => {
      const parentId = findPrintParentIdForChild(block.id, parentChildrenRef.current);
      if (!parentId || !prev.has(parentId)) return prev;
      const overrides = childDeselectOverrideRef.current.get(parentId);
      if (overrides?.has(block.id)) return prev;
      if (prev.has(block.id)) return prev;
      const next = new Set(prev);
      next.add(block.id);
      return next;
    });
  }, [bumpRegistry]);

  /** 접기/펼침으로 DOM이 바뀌어도 선택 상태는 유지 (레지스트리만 해제) */
  const unregisterBlock = useCallback(
    (id: string) => {
      if (registryRef.current.delete(id)) bumpRegistry();
    },
    [bumpRegistry],
  );

  const registerParentChildren = useCallback((parentId: string, childIds: string[]) => {
    parentChildrenRef.current.set(parentId, [...childIds]);
    setSelectedIds((prev) => {
      if (!prev.has(parentId)) return prev;
      const next = new Set(prev);
      const overrides = childDeselectOverrideRef.current.get(parentId);
      let changed = false;
      for (const childId of childIds) {
        if (overrides?.has(childId)) continue;
        if (!next.has(childId)) {
          next.add(childId);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const unregisterParentChildren = useCallback((parentId: string) => {
    parentChildrenRef.current.delete(parentId);
  }, []);

  const selectBlock = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const has = prev.has(id);
      if (selected && has) return prev;
      if (!selected && !has) return prev;
      const next = new Set(prev);
      const isParent = parentChildrenRef.current.has(id);
      const parentId = findPrintParentIdForChild(id, parentChildrenRef.current);

      if (selected) {
        next.add(id);
        if (isParent) {
          childDeselectOverrideRef.current.delete(id);
          applyParentChildPrintCascade(
            id,
            true,
            next,
            parentChildrenRef.current,
            childDeselectOverrideRef.current,
          );
        } else if (parentId) {
          getChildPrintOverrideSet(childDeselectOverrideRef.current, parentId).delete(id);
        }
      } else {
        next.delete(id);
        if (isParent) {
          childDeselectOverrideRef.current.delete(id);
          applyParentChildPrintCascade(
            id,
            false,
            next,
            parentChildrenRef.current,
            childDeselectOverrideRef.current,
          );
        } else if (parentId && prev.has(parentId)) {
          getChildPrintOverrideSet(childDeselectOverrideRef.current, parentId).add(id);
        }
      }
      return next;
    });
  }, []);

  const toggleBlock = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const has = prev.has(id);
      const next = new Set(prev);
      const isParent = parentChildrenRef.current.has(id);
      const parentId = findPrintParentIdForChild(id, parentChildrenRef.current);

      if (isParent) {
        if (has) {
          next.delete(id);
          childDeselectOverrideRef.current.delete(id);
          applyParentChildPrintCascade(
            id,
            false,
            next,
            parentChildrenRef.current,
            childDeselectOverrideRef.current,
          );
        } else {
          next.add(id);
          childDeselectOverrideRef.current.delete(id);
          applyParentChildPrintCascade(
            id,
            true,
            next,
            parentChildrenRef.current,
            childDeselectOverrideRef.current,
          );
        }
        return next;
      }

      if (has) {
        next.delete(id);
        if (parentId && prev.has(parentId)) {
          getChildPrintOverrideSet(childDeselectOverrideRef.current, parentId).add(id);
        }
      } else {
        next.add(id);
        if (parentId) {
          getChildPrintOverrideSet(childDeselectOverrideRef.current, parentId).delete(id);
        }
      }
      return next;
    });
  }, []);

  const isSelected = useCallback(
    (id: string) => selectedIds.has(id),
    [selectedIds],
  );

  const clearAllSelections = useCallback(() => {
    setSelectedIds(new Set());
    childDeselectOverrideRef.current.clear();
  }, []);

  const runPrintForIds = useCallback(
    (ids: Set<string>) => {
      const idsToPrint = filterSelectedBlockIdsForPrint(ids, parentChildrenRef.current);
      const blocks = idsToPrint
        .map((id) => registryRef.current.get(id))
        .filter((b): b is EgoOkReportPrintBlockMeta => Boolean(b))
        .map((b) => {
          const root = b.getRoot();
          if (!root) return null;
          return {
            id: b.id,
            title: b.title,
            subtitle: b.subtitle,
            root,
            omitSectionHeading: b.omitSectionHeadingInBundle,
            documentHeadingSuffix: b.documentHeadingSuffix,
          };
        })
        .filter((b): b is NonNullable<typeof b> => Boolean(b));

      if (!blocks.length) return;

      const restores = blocks.flatMap((block) => [
        revealPrintAncestors(block.root),
        revealPrintSurfacesInSubtree(block.root),
      ]);
      try {
        void document.body.offsetHeight;
        const ordered = sortPrintBlocksByDocumentOrder(blocks);
        setPrinting(true);
        printEgoOkReportDomBlocks({ reportLabel, blocks: ordered }, () => setPrinting(false));
      } finally {
        for (const restore of restores) restore();
      }
    },
    [reportLabel],
  );

  const printSelected = useCallback(() => {
    runPrintForIds(selectedIds);
  }, [runPrintForIds, selectedIds]);

  const printBlockNow = useCallback(
    (id: string) => {
      runPrintForIds(new Set([id]));
    },
    [runPrintForIds],
  );

  const printAll = useCallback(() => {
    const allIds = new Set(registryRef.current.keys());
    const effective = new Set<string>();
    const emptyOverrides: ParentChildPrintOverrides = new Map();
    for (const id of Array.from(allIds)) {
      effective.add(id);
      if (parentChildrenRef.current.has(id)) {
        applyParentChildPrintCascade(id, true, effective, parentChildrenRef.current, emptyOverrides);
      }
    }
    runPrintForIds(effective);
  }, [runPrintForIds]);

  const registeredBlockCount = registryRef.current.size;

  const setReportLabelStable = useCallback((label: string) => {
    setReportLabel(label);
  }, []);

  const value = useMemo(
    () => ({
      reportLabel,
      setReportLabel: setReportLabelStable,
      toggleBlock,
      selectBlock,
      isSelected,
      registerBlock,
      unregisterBlock,
      registerParentChildren,
      unregisterParentChildren,
      selectedCount: selectedIds.size,
      clearAllSelections,
      printSelected,
      printAll,
      printBlockNow,
      printing,
      registeredBlockCount,
    }),
    [
      reportLabel,
      setReportLabelStable,
      toggleBlock,
      selectBlock,
      isSelected,
      registerBlock,
      unregisterBlock,
      registerParentChildren,
      unregisterParentChildren,
      selectedIds,
      clearAllSelections,
      printSelected,
      printAll,
      printBlockNow,
      printing,
      registeredBlockCount,
      registryTick,
    ],
  );

  return (
    <EgoOkReportBlockPrintContext.Provider value={value}>{children}</EgoOkReportBlockPrintContext.Provider>
  );
}

export function useEgoOkReportBlockPrint(): EgoOkReportBlockPrintContextValue {
  const ctx = useContext(EgoOkReportBlockPrintContext);
  if (!ctx) {
    throw new Error('useEgoOkReportBlockPrint must be used within EgoOkReportBlockPrintProvider');
  }
  return ctx;
}

export function useEgoOkReportBlockPrintOptional(): EgoOkReportBlockPrintContextValue | null {
  return useContext(EgoOkReportBlockPrintContext);
}
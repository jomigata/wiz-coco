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
import { printEgoOkReportDomBlocks } from '@/lib/egoOkReportBlockPrint';
import { filterSelectedBlockIdsForPrint } from '@/lib/egoOkTherapyPrintBlocks';

export type EgoOkReportPrintBlockMeta = {
  id: string;
  title: string;
  subtitle?: string;
  getRoot: () => HTMLElement | null;
};

type Registry = Map<string, EgoOkReportPrintBlockMeta>;

type EgoOkReportBlockPrintContextValue = {
  reportLabel: string;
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
  printing: boolean;
};

const EgoOkReportBlockPrintContext = createContext<EgoOkReportBlockPrintContextValue | null>(null);

export function EgoOkReportBlockPrintProvider({
  reportLabel,
  children,
}: {
  reportLabel: string;
  children: ReactNode;
}) {
  const registryRef = useRef<Registry>(new Map());
  const parentChildrenRef = useRef<Map<string, string[]>>(new Map());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const cascadeParentChildSelection = useCallback((parentId: string, selected: boolean, next: Set<string>) => {
    const children = parentChildrenRef.current.get(parentId);
    if (!children?.length) return;
    for (const childId of children) {
      if (selected) next.add(childId);
      else next.delete(childId);
    }
  }, []);
  const [printing, setPrinting] = useState(false);

  const registerBlock = useCallback((block: EgoOkReportPrintBlockMeta) => {
    registryRef.current.set(block.id, block);
    setSelectedIds((prev) => {
      for (const [parentId, children] of Array.from(parentChildrenRef.current.entries())) {
        if (!children.includes(block.id) || !prev.has(parentId)) continue;
        if (prev.has(block.id)) return prev;
        const next = new Set(prev);
        next.add(block.id);
        return next;
      }
      return prev;
    });
  }, []);

  /** 접기/펼침으로 DOM이 바뀌어도 선택 상태는 유지 (레지스트리만 해제) */
  const unregisterBlock = useCallback((id: string) => {
    registryRef.current.delete(id);
  }, []);

  const registerParentChildren = useCallback((parentId: string, childIds: string[]) => {
    parentChildrenRef.current.set(parentId, [...childIds]);
    setSelectedIds((prev) => {
      if (!prev.has(parentId)) return prev;
      const next = new Set(prev);
      let changed = false;
      for (const childId of childIds) {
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

  const selectBlock = useCallback(
    (id: string, selected: boolean) => {
      setSelectedIds((prev) => {
        const has = prev.has(id);
        if (selected && has) return prev;
        if (!selected && !has) return prev;
        const next = new Set(prev);
        if (selected) next.add(id);
        else next.delete(id);
        cascadeParentChildSelection(id, selected, next);
        return next;
      });
    },
    [cascadeParentChildSelection],
  );

  const toggleBlock = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        const has = prev.has(id);
        const next = new Set(prev);
        if (has) next.delete(id);
        else next.add(id);
        cascadeParentChildSelection(id, !has, next);
        return next;
      });
    },
    [cascadeParentChildSelection],
  );

  const isSelected = useCallback(
    (id: string) => selectedIds.has(id),
    [selectedIds],
  );

  const clearAllSelections = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const printSelected = useCallback(() => {
    const idsToPrint = filterSelectedBlockIdsForPrint(selectedIds, parentChildrenRef.current);
    const blocks = idsToPrint
      .map((id) => registryRef.current.get(id))
      .filter((b): b is EgoOkReportPrintBlockMeta => Boolean(b))
      .map((b) => {
        const root = b.getRoot();
        if (!root) return null;
        return { title: b.title, subtitle: b.subtitle, root };
      })
      .filter((b): b is NonNullable<typeof b> => Boolean(b))
      .sort((a, b) => {
        const ta = a.root.getBoundingClientRect().top;
        const tb = b.root.getBoundingClientRect().top;
        if (ta !== tb) return ta - tb;
        return a.root.getBoundingClientRect().left - b.root.getBoundingClientRect().left;
      });
    if (!blocks.length) return;
    setPrinting(true);
    printEgoOkReportDomBlocks({ reportLabel, blocks }, () => setPrinting(false));
  }, [reportLabel, selectedIds]);

  const value = useMemo(
    () => ({
      reportLabel,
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
      printing,
    }),
    [
      reportLabel,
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
      printing,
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
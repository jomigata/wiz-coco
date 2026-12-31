'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { printEgoOkReportDomBlocks } from '@/lib/egoOkReportBlockPrint';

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
  isSelected: (id: string) => boolean;
  registerBlock: (block: EgoOkReportPrintBlockMeta) => void;
  unregisterBlock: (id: string) => void;
  selectedCount: number;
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
  const [registry] = useState<Registry>(() => new Map());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [printing, setPrinting] = useState(false);

  const registerBlock = useCallback((block: EgoOkReportPrintBlockMeta) => {
    registry.set(block.id, block);
  }, [registry]);

  const unregisterBlock = useCallback(
    (id: string) => {
      registry.delete(id);
      setSelectedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
    [registry],
  );

  const toggleBlock = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const isSelected = useCallback((id: string) => selectedIds.has(id), [selectedIds]);

  const printSelected = useCallback(() => {
    const blocks = Array.from(selectedIds)
      .map((id) => registry.get(id))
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
    printEgoOkReportDomBlocks(
      { reportLabel, blocks },
      () => setPrinting(false),
    );
  }, [registry, reportLabel, selectedIds]);

  const value = useMemo(
    () => ({
      reportLabel,
      toggleBlock,
      isSelected,
      registerBlock,
      unregisterBlock,
      selectedCount: selectedIds.size,
      printSelected,
      printing,
    }),
    [
      reportLabel,
      toggleBlock,
      isSelected,
      registerBlock,
      unregisterBlock,
      selectedIds.size,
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
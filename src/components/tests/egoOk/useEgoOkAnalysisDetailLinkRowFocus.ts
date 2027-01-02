'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import {
  scrollAnalysisRowTitleToPanelTopInstant,
  useEgoOkReportTabNav,
  type EgoOkAnalysisDetailTab,
} from '@/components/tests/egoOk/egoOkReportTabNav';

const HIGHLIGHT_MS = 4800;

/** 6~10 상세보기 → 부정성/속마음 탭: 행 타이틀 스크롤 고정 + 링 하이라이트 */
export function useEgoOkAnalysisDetailLinkRowFocus(
  tab: EgoOkAnalysisDetailTab,
  openRow: (egoId: EgoScaleId) => void,
  enabled = true,
) {
  const tabNav = useEgoOkReportTabNav();
  const openedFromDetailLinkRef = useRef(false);
  const [highlightEgoId, setHighlightEgoId] = useState<EgoScaleId | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearRowHighlight = useCallback(() => {
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setHighlightEgoId(null);
  }, []);

  const scheduleRowHighlight = useCallback((egoId: EgoScaleId) => {
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightEgoId(egoId);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightEgoId(null);
      highlightTimerRef.current = null;
    }, HIGHLIGHT_MS);
  }, []);

  useLayoutEffect(() => {
    if (!enabled) return;
    const focus = tabNav?.analysisDetailFocus;
    if (focus?.tab !== tab) return;
    openedFromDetailLinkRef.current = true;
    openRow(focus.egoId);
    tabNav?.clearAnalysisDetailFocus(tab);
    scheduleRowHighlight(focus.egoId);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollAnalysisRowTitleToPanelTopInstant(focus.egoId, tab);
      });
    });
  }, [enabled, openRow, scheduleRowHighlight, tab, tabNav, tabNav?.analysisDetailFocus]);

  return {
    openedFromDetailLinkRef,
    highlightEgoId,
    clearRowHighlight,
    isRowHighlighted: (egoId: EgoScaleId) => highlightEgoId === egoId,
  };
}
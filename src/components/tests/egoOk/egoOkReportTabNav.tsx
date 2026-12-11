'use client';

import { createContext, useContext } from 'react';

export type EgoOkReportTabNav = {
  selectTab: (id: string) => void;
  /** 탭 패널 스크롤 영역 — 고정 패널 안에서만 이동 (document scroll 금지) */
  scrollPanelElementToTop: (element: HTMLElement) => void;
};

/** 패널 보이는 영역 최상단과 element 최상단을 맞춤 */
export function alignElementToScrollContainerTop(scroller: HTMLElement, element: HTMLElement) {
  const nextTop =
    scroller.scrollTop +
    (element.getBoundingClientRect().top - scroller.getBoundingClientRect().top) -
    scroller.clientTop;
  scroller.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
}

export const EgoOkReportTabNavContext = createContext<EgoOkReportTabNav | null>(null);

export function useEgoOkReportTabNav(): EgoOkReportTabNav | null {
  return useContext(EgoOkReportTabNavContext);
}

/** cover(종합 요약) 제외 — 탭 순서와 동일한 일련번호 */
export const EGO_OK_REPORT_TAB_IDS = [
  'cover',
  'validity',
  'ktaa',
  'scale-90',
  'trait-overview',
  'egogram',
  'plus243',
  'self-help',
  'ok-life',
  'inner',
  'polarity',
] as const;

export type EgoOkReportTabId = (typeof EGO_OK_REPORT_TAB_IDS)[number];

export function egoOkReportSectionNumber(tabId: string): number | undefined {
  if (tabId === 'cover') return undefined;
  const index = EGO_OK_REPORT_TAB_IDS.indexOf(tabId as EgoOkReportTabId);
  if (index <= 0) return undefined;
  return index;
}

export function formatEgoOkSectionTitle(sectionNo: number | undefined, title: string): string {
  if (sectionNo == null) return title;
  return `${sectionNo}. ${title}`;
}

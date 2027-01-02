'use client';

import { createContext, useContext } from 'react';
import type { EgoScaleId } from '@/lib/egoOkScoring';

export type EgoOkAnalysisDetailTab = 'polarity' | 'inner';

export type EgoOkReportTabNav = {
  selectTab: (id: string) => void;
  /** 탭 패널 스크롤 영역 — 고정 패널 안에서만 이동 (document scroll 금지) */
  scrollPanelElementToTop: (element: HTMLElement) => void;
  /** 10·11번 탭 — 해당 자아 상세를 연 채로 이동할 때 설정 */
  analysisDetailFocus: { tab: EgoOkAnalysisDetailTab; egoId: EgoScaleId } | null;
  openAnalysisDetail: (tab: EgoOkAnalysisDetailTab, egoId: EgoScaleId) => void;
  clearAnalysisDetailFocus: (tab: EgoOkAnalysisDetailTab) => void;
  /** 10·11번 — 상세보기·딥링크 시 해당 자아만 표시 */
  singleEgoView: { tab: EgoOkAnalysisDetailTab; egoId: EgoScaleId } | null;
  clearSingleEgoView: (tab: EgoOkAnalysisDetailTab) => void;
  analysisReturnTarget: EgoOkAnalysisReturnTarget | null;
  returnToAnalysisOrigin: () => void;
  /** 10·11 또는 요약 상담포인트 — 지정 자아 요약 탭으로 (단일 보기·해시 해제) */
  navigateToScaleAnalysisSummary: (scaleId: EgoScaleId) => void;
  /** 4번 상담 순서 — 열린 상세 단계 (되돌아가기·기억용) */
  setCounselFlowOpenStep: (order: number | null) => void;
  /** 속마음·부정성에서 4번 상담 순서 복귀 — 단계 상세 유지·요약 타이틀 상단 스크롤 */
  counselFlowScrollToStep: EgoOkCounselFlowScrollTarget | null;
  clearCounselFlowScrollToStep: () => void;
};

export type EgoOkCounselFlowScrollTarget = {
  stepOrder: number;
  scaleId: EgoScaleId;
};

export function egoOkCounselFlowStepElementId(order: number): string {
  return `ego-ok-counsel-flow-step-${order}`;
}

/** CP~AC 분석 — 그래프 아래 「NP (양육적 부모) 요약」 등 포스터 블록 */
export function egoOkScaleSummaryPosterElementId(scaleId: EgoScaleId): string {
  return `ego-ok-scale-${scaleId}`;
}

/** 「CP (비판적 부모) 요약」 제목 줄 — 상담 순서 복귀 스크롤 앵커 */
export function egoOkScaleSummaryTitleElementId(scaleId: EgoScaleId): string {
  return `ego-ok-scale-summary-title-${scaleId}`;
}

const SCALE_SUMMARY_SCROLL_MAX_ATTEMPTS = 16;

/** 5~9·4번 상담 순서 복귀 — 「CP (비판적 부모) 요약」 타이틀이 패널 최상단에 오도록 */
export function scrollEgoScaleSummaryTitleToPanelTop(
  scaleId: EgoScaleId,
  options?: { counselFlowStepOrder?: number },
) {
  let attempts = 0;
  const stepOrder = options?.counselFlowStepOrder;

  const align = (element: HTMLElement) => {
    const scroller = element.closest('[data-ego-ok-report-panel-scroll]') as HTMLElement | null;
    if (!scroller) {
      element.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    const nextTop =
      scroller.scrollTop +
      (element.getBoundingClientRect().top - scroller.getBoundingClientRect().top) -
      scroller.clientTop;
    scroller.scrollTo({ top: Math.max(0, nextTop), behavior: 'auto' });
  };

  const tryScroll = () => {
    const target =
      document.getElementById(egoOkScaleSummaryTitleElementId(scaleId)) ??
      document.getElementById(egoOkScaleSummaryPosterElementId(scaleId)) ??
      (stepOrder != null ? document.getElementById(egoOkCounselFlowStepElementId(stepOrder)) : null);

    if (target) {
      requestAnimationFrame(() => align(target));
      return;
    }

    attempts += 1;
    if (attempts < SCALE_SUMMARY_SCROLL_MAX_ATTEMPTS) {
      requestAnimationFrame(tryScroll);
    }
  };

  requestAnimationFrame(tryScroll);
}

/** @deprecated use scrollEgoScaleSummaryTitleToPanelTop */
export function scrollCounselFlowScaleSummaryTitleToPanelTop(
  scaleId: EgoScaleId,
  stepOrder: number,
) {
  scrollEgoScaleSummaryTitleToPanelTop(scaleId, { counselFlowStepOrder: stepOrder });
}

/** 패널 보이는 영역 최상단과 element 최상단을 맞춤 */
export function alignElementToScrollContainerTop(scroller: HTMLElement, element: HTMLElement) {
  const nextTop =
    scroller.scrollTop +
    (element.getBoundingClientRect().top - scroller.getBoundingClientRect().top) -
    scroller.clientTop;
  scroller.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
}

/** 상담 리포트 탭 패널 스크롤 영역 최상단에 element 상단을 맞춤 */
export function egoOkPolarityAnalysisRowId(egoId: EgoScaleId): string {
  return `ego-ok-polarity-row-${egoId}`;
}

export function egoOkInnerMindAnalysisRowId(egoId: EgoScaleId): string {
  return `ego-ok-inner-row-${egoId}`;
}

export function polarityAnalysisRowPrintBlockId(egoId: EgoScaleId): string {
  return `polarity-${egoId}-row`;
}

export function scrollReportPanelElementToVisibleTop(
  element: HTMLElement | null,
  options?: { insetPx?: number },
) {
  scrollReportPanelElementToVisibleLine(element, 1, 26, options?.insetPx ?? 0);
}

/** 10·11번 — SectionCard `pageTitle`(부정성·속마음 분석)을 패널 스크롤 최상단에 맞춤 */
export function scrollEgoOkActiveTabPageHeaderToPanelTop(
  scroller: HTMLElement | null | undefined = undefined,
) {
  const root =
    scroller ??
    (document.querySelector('[data-ego-ok-report-panel-scroll]') as HTMLElement | null);
  if (!root) return false;
  const header = root.querySelector('[data-ego-ok-tab-page-header]') as HTMLElement | null;
  if (!header) {
    root.scrollTo({ top: 0, behavior: 'auto' });
    return false;
  }
  const nextTop =
    root.scrollTop +
    (header.getBoundingClientRect().top - root.getBoundingClientRect().top) -
    root.clientTop;
  root.scrollTo({ top: Math.max(0, nextTop), behavior: 'auto' });
  return true;
}

const DRILL_IN_TAB_PAGE_TITLE_SCROLL_MAX_ATTEMPTS = 48;

/** 6~10 자아 → 속마음·부정성 상세보기 — 탭 패널이 붙은 뒤 pageTitle을 여러 프레임 재시도 */
export function scheduleEgoOkDrillInTabPageTitleScroll(
  getScroller: () => HTMLElement | null,
  options?: { settleFrames?: number },
) {
  const settleFrames = options?.settleFrames ?? 4;
  let attempts = 0;
  let settled = 0;

  const run = () => {
    const scroller = getScroller();
    if (!scroller) {
      if (++attempts < DRILL_IN_TAB_PAGE_TITLE_SCROLL_MAX_ATTEMPTS) {
        requestAnimationFrame(run);
      }
      return;
    }

    const header = scroller.querySelector('[data-ego-ok-tab-page-header]');
    if (!header) {
      if (++attempts < DRILL_IN_TAB_PAGE_TITLE_SCROLL_MAX_ATTEMPTS) {
        requestAnimationFrame(run);
      } else {
        scroller.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    scrollEgoOkActiveTabPageHeaderToPanelTop(scroller);
    settled += 1;
    if (settled < settleFrames && attempts < DRILL_IN_TAB_PAGE_TITLE_SCROLL_MAX_ATTEMPTS) {
      attempts += 1;
      requestAnimationFrame(run);
      return;
    }
  };

  requestAnimationFrame(run);
}

/** 패널 보이는 영역에서 element 상단을 N번째 줄 위치에 맞춤 (1=맨 위, 3=세 번째 줄) */
export function scrollReportPanelElementToVisibleLine(
  element: HTMLElement | null,
  lineFromTop: number,
  lineHeightPx = 26,
  topInsetPx = 0,
) {
  if (!element) return;
  const offsetPx = Math.max(0, (Math.max(1, lineFromTop) - 1) * lineHeightPx) + Math.max(0, topInsetPx);
  requestAnimationFrame(() => {
    const scroller = element.closest('[data-ego-ok-report-panel-scroll]') as HTMLElement | null;
    if (scroller) {
      const nextTop =
        scroller.scrollTop +
        (element.getBoundingClientRect().top - scroller.getBoundingClientRect().top) -
        scroller.clientTop -
        offsetPx;
      scroller.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
      return;
    }
    const top = window.scrollY + element.getBoundingClientRect().top - offsetPx;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });
}

export const EgoOkReportTabNavContext = createContext<EgoOkReportTabNav | null>(null);

export function useEgoOkReportTabNav(): EgoOkReportTabNav | null {
  return useContext(EgoOkReportTabNavContext);
}

/** cover(종합 요약) 제외 — 탭 순서와 동일한 일련번호 */
export const EGO_OK_REPORT_TAB_IDS = [
  'cover',
  'ktaa',
  'validity',
  'plus243',
  'counsel-flow',
  'self-help',
  'cp-analysis',
  'np-analysis',
  'a-analysis',
  'fc-analysis',
  'ac-analysis',
  'polarity',
  'inner',
  'ok-life',
] as const;

export const EGO_OK_SCALE_ANALYSIS_TAB = {
  CP: 'cp-analysis',
  NP: 'np-analysis',
  A: 'a-analysis',
  FC: 'fc-analysis',
  AC: 'ac-analysis',
} as const;

export type EgoOkReportTabId = (typeof EGO_OK_REPORT_TAB_IDS)[number];

/** 10~11번 상세 → 5~9 자아 분석 또는 4번 상담 순서 상세로 되돌아갈 때 */
export type EgoOkAnalysisReturnTarget =
  | {
      kind: 'counsel-flow';
      stepOrder: number;
      scaleId: EgoScaleId;
      panelScrollTop: number;
    }
  | {
      kind: 'scale-analysis';
      tabId: EgoOkReportTabId;
      panelScrollTop: number;
      scaleId: EgoScaleId;
    };

const EGO_OK_SCALE_ANALYSIS_TAB_ID_SET = new Set<string>(Object.values(EGO_OK_SCALE_ANALYSIS_TAB));

export function isEgoOkScaleAnalysisTabId(tabId: string): tabId is EgoOkReportTabId {
  return EGO_OK_SCALE_ANALYSIS_TAB_ID_SET.has(tabId);
}

export function egoScaleIdFromAnalysisTab(tabId: string): EgoScaleId | null {
  const entry = Object.entries(EGO_OK_SCALE_ANALYSIS_TAB).find(([, id]) => id === tabId);
  return entry ? (entry[0] as EgoScaleId) : null;
}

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

const EGO_SCALE_TAB_MENU_LABEL: Partial<Record<EgoOkReportTabId, string>> = {
  'cp-analysis': 'CP 자아',
  'np-analysis': 'NP 자아',
  'a-analysis': 'A 자아',
  'fc-analysis': 'FC 자아',
  'ac-analysis': 'AC 자아',
  polarity: '부정성',
  inner: '속마음',
  'ok-life': '인생태도',
  'counsel-flow': '상담 순서',
};

/** 4~8 자아 분석 탭 짧은 제목 — 예: CP 자아 */
export function egoOkScaleAnalysisTitle(scaleId: EgoScaleId): string {
  const tabId = EGO_OK_SCALE_ANALYSIS_TAB[scaleId];
  return EGO_SCALE_TAB_MENU_LABEL[tabId] ?? `${scaleId} 자아`;
}

/** 탭 바에 쓰는 짧은 제목 (패널 헤더 문구와 다를 수 있음) */
export function egoOkReportTabMenuLabel(tabId: string, panelTitle: string): string {
  if (tabId === 'ktaa') return '그래프';
  const scaleMenu = EGO_SCALE_TAB_MENU_LABEL[tabId as EgoOkReportTabId];
  if (scaleMenu) return scaleMenu;
  return panelTitle;
}

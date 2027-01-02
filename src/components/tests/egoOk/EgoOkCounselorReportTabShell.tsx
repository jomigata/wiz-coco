'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  EGO_OK_REPORT_PANEL_OUTER,
  EGO_OK_REPORT_PANEL_SCROLL,
  EGO_OK_REPORT_TAB_ACTIVE,
  EGO_OK_REPORT_TAB_BAR,
  EGO_OK_REPORT_TAB_IDLE,
  EGO_OK_REPORT_TAB_PREVIEW,
} from '@/components/tests/egoOk/egoOkReportChrome';
import EgoOkReportScrollRegion from '@/components/tests/egoOk/EgoOkReportScrollRegion';
import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  EgoOkReportTabNavContext,
  egoScaleIdFromAnalysisTab,
  formatEgoOkSectionTitle,
  isEgoOkScaleAnalysisTabId,
  scheduleEgoOkDrillInTabPageTitleScroll,
  scrollEgoScaleSummaryTitleToPanelTop,
  type EgoOkAnalysisDetailTab,
  type EgoOkAnalysisReturnTarget,
  type EgoOkCounselFlowScrollTarget,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import {
  parseEgoOkAnalysisDeeplink,
  syncEgoOkAnalysisDeeplink,
  type EgoOkAnalysisDeeplink,
} from '@/lib/egoOkReportAnalysisDeeplink';

export type CounselorReportTab = {
  id: string;
  label: string;
  short?: string;
  description?: string;
  /** cover(종합 요약) 제외 일련번호 */
  sectionNo?: number;
  /** 탭 버튼에 4. … 대신 표시할 전체 제목 (4+ 등) */
  sectionTitle?: string;
  panel: ReactNode;
};

type Props = {
  tabs: CounselorReportTab[];
  defaultTabId?: string;
  /** fixed nav top (Tailwind top-* class suffix e.g. 16 → top-16) */
  fixedTopClass?: string;
};

const TAB_BAR_FALLBACK_BOTTOM_PX = 64 + 36 + 52;

export default function EgoOkCounselorReportTabShell({
  tabs,
  defaultTabId,
  fixedTopClass = 'top-16',
}: Props) {
  const firstId = tabs[0]?.id ?? '';
  const [activeId, setActiveId] = useState(defaultTabId ?? firstId);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const [previewId, setPreviewId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabScrollRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [navBottomPx, setNavBottomPx] = useState(TAB_BAR_FALLBACK_BOTTOM_PX);

  useLayoutEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (nav) setNavBottomPx(nav.getBoundingClientRect().bottom);
    };
    measure();
    window.addEventListener('resize', measure);
    const nav = navRef.current;
    const ro = nav && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (nav && ro) ro.observe(nav);
    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [tabs.length]);

  const displayId = previewId ?? activeId;
  const activePanel =
    tabs.find((t) => t.id === displayId)?.panel ?? tabs.find((t) => t.id === activeId)?.panel;

  const selectTab = useCallback((id: string, options?: { preserveAnalysisReturn?: boolean }) => {
    const prev = activeIdRef.current;
    if (id !== prev && (prev === 'polarity' || prev === 'inner')) {
      setSingleEgoView(null);
      syncEgoOkAnalysisDeeplink(null);
    }
    if ((id === 'polarity' || id === 'inner') && !options?.preserveAnalysisReturn) {
      setAnalysisReturnTarget(null);
    }
    setActiveId(id);
    setPreviewId(null);
  }, []);

  const onTabEnter = useCallback((id: string) => {
    setPreviewId(id);
  }, []);

  const lockPreviewToActive = useCallback(() => {
    if (previewId && previewId !== activeId) {
      setActiveId(previewId);
    }
    setPreviewId(null);
  }, [previewId, activeId]);

  const scrollPanelElementToTop = useCallback((element: HTMLElement) => {
    const scroller = scrollRef.current;
    if (!scroller || !scroller.contains(element)) return;
    const top =
      element.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }, []);

  const [analysisDetailFocus, setAnalysisDetailFocus] = useState<{
    tab: EgoOkAnalysisDetailTab;
    egoId: EgoScaleId;
  } | null>(null);
  const [singleEgoView, setSingleEgoView] = useState<EgoOkAnalysisDeeplink | null>(null);
  const [analysisReturnTarget, setAnalysisReturnTarget] =
    useState<EgoOkAnalysisReturnTarget | null>(null);
  const counselFlowOpenStepRef = useRef<number | null>(null);
  const [counselFlowScrollToStep, setCounselFlowScrollToStep] =
    useState<EgoOkCounselFlowScrollTarget | null>(null);
  const [scaleAnalysisScrollToSummary, setScaleAnalysisScrollToSummary] =
    useState<EgoScaleId | null>(null);

  useLayoutEffect(() => {
    if (counselFlowScrollToStep != null || scaleAnalysisScrollToSummary != null) return;

    const view = singleEgoView;
    const drillInTabPageTitle =
      view != null &&
      (view.tab === 'polarity' || view.tab === 'inner') &&
      activeId === view.tab;

    if (drillInTabPageTitle) {
      scheduleEgoOkDrillInTabPageTitleScroll(() => scrollRef.current);
      return;
    }
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeId, singleEgoView, counselFlowScrollToStep, scaleAnalysisScrollToSummary]);

  useEffect(() => {
    const view = singleEgoView;
    if (!view || activeId !== view.tab) return;
    if (view.tab !== 'polarity' && view.tab !== 'inner') return;
    scheduleEgoOkDrillInTabPageTitleScroll(() => scrollRef.current);
  }, [activeId, singleEgoView]);

  const applyAnalysisDeeplink = useCallback((link: EgoOkAnalysisDeeplink | null) => {
    if (!link) {
      setSingleEgoView(null);
      syncEgoOkAnalysisDeeplink(null);
      return;
    }
    setSingleEgoView(link);
    setAnalysisDetailFocus(link);
    setActiveId(link.tab);
    setPreviewId(null);
    syncEgoOkAnalysisDeeplink(link);
    if (link.tab === 'polarity' || link.tab === 'inner') {
      scheduleEgoOkDrillInTabPageTitleScroll(() => scrollRef.current);
    }
  }, []);

  useEffect(() => {
    const applyFromHash = () => {
      const next = parseEgoOkAnalysisDeeplink(window.location.hash);
      if (next) applyAnalysisDeeplink(next);
      else setSingleEgoView(null);
    };
    applyFromHash();
    window.addEventListener('hashchange', applyFromHash);
    return () => window.removeEventListener('hashchange', applyFromHash);
  }, [applyAnalysisDeeplink]);

  useEffect(() => {
    const scaleId = scaleAnalysisScrollToSummary;
    if (!scaleId || !isEgoOkScaleAnalysisTabId(activeId)) return;
    if (egoScaleIdFromAnalysisTab(activeId) !== scaleId) return;
    setScaleAnalysisScrollToSummary(null);
    scrollEgoScaleSummaryTitleToPanelTop(scaleId);
  }, [activeId, scaleAnalysisScrollToSummary]);

  const setCounselFlowOpenStep = useCallback((order: number | null) => {
    counselFlowOpenStepRef.current = order;
  }, []);

  const clearCounselFlowScrollToStep = useCallback(() => {
    setCounselFlowScrollToStep(null);
  }, []);

  const openAnalysisDetail = useCallback(
    (tab: EgoOkAnalysisDetailTab, egoId: EgoScaleId) => {
      const panelScrollTop = scrollRef.current?.scrollTop ?? 0;
      if (activeId === 'counsel-flow' && counselFlowOpenStepRef.current != null) {
        setAnalysisReturnTarget({
          kind: 'counsel-flow',
          stepOrder: counselFlowOpenStepRef.current,
          scaleId: egoId,
          panelScrollTop,
        });
      } else if (isEgoOkScaleAnalysisTabId(activeId)) {
        const scaleId = egoScaleIdFromAnalysisTab(activeId) ?? egoId;
        setAnalysisReturnTarget({
          kind: 'scale-analysis',
          tabId: activeId,
          panelScrollTop,
          scaleId,
        });
      }
      const link: EgoOkAnalysisDeeplink = { tab, egoId };
      setSingleEgoView(link);
      setAnalysisDetailFocus(link);
      syncEgoOkAnalysisDeeplink(link);
      selectTab(tab, { preserveAnalysisReturn: true });
      scheduleEgoOkDrillInTabPageTitleScroll(() => scrollRef.current);
    },
    [activeId, selectTab],
  );

  const clearAnalysisDetailFocus = useCallback((tab: EgoOkAnalysisDetailTab) => {
    setAnalysisDetailFocus((prev) => (prev?.tab === tab ? null : prev));
  }, []);

  const clearSingleEgoView = useCallback((tab: EgoOkAnalysisDetailTab) => {
    setSingleEgoView((prev) => {
      if (prev?.tab !== tab) return prev;
      syncEgoOkAnalysisDeeplink(null);
      return null;
    });
    setAnalysisDetailFocus(null);
  }, []);

  const returnToAnalysisOrigin = useCallback(() => {
    const target = analysisReturnTarget;
    setSingleEgoView(null);
    syncEgoOkAnalysisDeeplink(null);
    setAnalysisDetailFocus(null);
    if (!target) return;
    if (target.kind === 'counsel-flow') {
      setCounselFlowScrollToStep({ stepOrder: target.stepOrder, scaleId: target.scaleId });
      selectTab('counsel-flow');
      return;
    }
    setScaleAnalysisScrollToSummary(target.scaleId);
    selectTab(target.tabId);
  }, [analysisReturnTarget, selectTab]);

  const navigateToScaleAnalysisSummary = useCallback(
    (scaleId: EgoScaleId) => {
      setSingleEgoView(null);
      syncEgoOkAnalysisDeeplink(null);
      setAnalysisDetailFocus(null);
      setScaleAnalysisScrollToSummary(scaleId);
      selectTab(EGO_OK_SCALE_ANALYSIS_TAB[scaleId]);
    },
    [selectTab],
  );

  const tabNav = useMemo(
    () => ({
      selectTab,
      scrollPanelElementToTop,
      analysisDetailFocus,
      openAnalysisDetail,
      clearAnalysisDetailFocus,
      singleEgoView,
      clearSingleEgoView,
      analysisReturnTarget,
      returnToAnalysisOrigin,
      navigateToScaleAnalysisSummary,
      setCounselFlowOpenStep,
      counselFlowScrollToStep,
      clearCounselFlowScrollToStep,
    }),
    [
      selectTab,
      scrollPanelElementToTop,
      analysisDetailFocus,
      openAnalysisDetail,
      clearAnalysisDetailFocus,
      singleEgoView,
      clearSingleEgoView,
      analysisReturnTarget,
      returnToAnalysisOrigin,
      navigateToScaleAnalysisSummary,
      setCounselFlowOpenStep,
      counselFlowScrollToStep,
      clearCounselFlowScrollToStep,
    ],
  );

  if (!tabs.length) return null;

  const panelHeight = `calc(100dvh - ${navBottomPx}px - 0.5rem)`;

  return (
    <EgoOkReportTabNavContext.Provider value={tabNav}>
    <div className="w-full">
      <nav
        ref={navRef}
        className={`fixed inset-x-0 ${fixedTopClass} z-50 ${EGO_OK_REPORT_TAB_BAR}`}
        aria-label="검사 결과 섹션"
      >
        <div className="relative mx-auto w-full max-w-[min(100%,112rem)] px-2 py-1.5 sm:px-3">
          <EgoOkReportScrollRegion
            scrollRef={tabScrollRef}
            scrollClassName="flex items-stretch gap-1 overflow-x-auto [scrollbar-width:thin]"
            axes="horizontal"
            pinEdges
          >
            {tabs.map((tab) => {
            const isActive = tab.id === activeId;
            const isPreview = previewId === tab.id && previewId !== activeId;
            const shell = isActive
              ? EGO_OK_REPORT_TAB_ACTIVE
              : isPreview
                ? EGO_OK_REPORT_TAB_PREVIEW
                : EGO_OK_REPORT_TAB_IDLE;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                onMouseEnter={() => onTabEnter(tab.id)}
                aria-current={isActive ? 'true' : undefined}
                title={tab.description ?? tab.label}
                className={`group relative min-h-[2.125rem] w-max max-w-[11rem] shrink-0 rounded-md px-2 py-1 text-left transition-[border-color,background,box-shadow,color] duration-200 ease-out sm:max-w-none sm:px-2.5 sm:py-1.5 ${shell}`}
              >
                <span
                  className={`block whitespace-nowrap text-[11px] font-bold leading-tight sm:text-xs ${
                    isActive ? 'text-white' : isPreview ? 'text-white/95' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                >
                  {tab.sectionTitle ?? formatEgoOkSectionTitle(tab.sectionNo, tab.label)}
                </span>
              </button>
            );
          })}
          </EgoOkReportScrollRegion>
        </div>
      </nav>

      <div
        className={`fixed inset-x-2 bottom-2 z-40 ${EGO_OK_REPORT_PANEL_OUTER}`}
        style={{ top: navBottomPx, height: panelHeight }}
        onMouseEnter={lockPreviewToActive}
      >
        <EgoOkReportScrollRegion
          scrollRef={scrollRef}
          className="h-full min-h-0"
          scrollClassName={`h-full overflow-auto overscroll-contain p-2 [scrollbar-width:thin] ${EGO_OK_REPORT_PANEL_SCROLL}`}
          scrollDataAttrs={{ 'data-ego-ok-report-panel-scroll': '' }}
          regionTopRef={navRef}
          pinEdges
        >
          <div key={displayId} className="flex min-h-min flex-col gap-2">
            {activePanel}
          </div>
        </EgoOkReportScrollRegion>
      </div>

      <div className="pointer-events-none invisible" style={{ height: panelHeight }} aria-hidden />
    </div>
    </EgoOkReportTabNavContext.Provider>
  );
}

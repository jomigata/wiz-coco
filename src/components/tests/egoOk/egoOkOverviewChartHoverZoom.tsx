'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CHART_MAGNIFIER_COLLAPSED_LENS_CM,
  CHART_MAGNIFIER_LENS_DIAMETER_CM,
  CHART_MAGNIFIER_ZOOM,
  ChartMagnifierLensPortal,
  chartMagnifierPrefersReducedMotion,
} from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

type BarChartZoomMode = 'idle' | 'hoverPortal' | 'lensCollapsed' | 'lensExpanded';

type Pointer = {
  localX: number;
  localY: number;
  clientX: number;
  clientY: number;
};

const HOVER_ZOOM_INTERACTIVE =
  'cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

function pointerFromEvent(e: ReactMouseEvent<HTMLDivElement>, rect: DOMRect): Pointer {
  return {
    localX: e.clientX - rect.left,
    localY: e.clientY - rect.top,
    clientX: e.clientX,
    clientY: e.clientY,
  };
}

/**
 * 막대 개요 차트 — 마우스 오버 시 카드 확대, 클릭 시 원래 크기 + 「−」 돋보기,
 * 다시 클릭 시 마우스 추적 확대 렌즈.
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대 · 클릭하면 돋보기(−/확대) 전환',
  anchorDataAttribute,
}: {
  children: ReactNode;
  overlay?: ReactNode;
  className?: string;
  zoomScale?: number;
  role?: string;
  ariaLabel?: string;
  title?: string;
  anchorDataAttribute?: Record<string, string>;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const hoverPortalHoverRef = useRef(false);
  const [mode, setMode] = useState<BarChartZoomMode>('idle');
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [hostSize, setHostSize] = useState({ w: 0, h: 0 });
  const [pointer, setPointer] = useState<Pointer | null>(null);

  const overlayNode = overlay ?? children;

  useLayoutEffect(() => {
    const el = anchorRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const sync = () => setHostSize({ w: el.clientWidth, h: el.clientHeight });
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const resetAll = useCallback(() => {
    setMode('idle');
    setHoverRect(null);
    setPointer(null);
  }, []);

  const onMouseEnter = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion()) return;
    if (mode !== 'idle') return;
    const el = anchorRef.current;
    if (el) setHoverRect(el.getBoundingClientRect());
    setMode('hoverPortal');
  }, [mode]);

  const onMouseLeave = useCallback(() => {
    if (mode === 'hoverPortal' && hoverPortalHoverRef.current) return;
    resetAll();
  }, [mode, resetAll]);

  const onMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (chartMagnifierPrefersReducedMotion()) return;
      const host = anchorRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const pt = pointerFromEvent(e, rect);
      if (mode === 'lensCollapsed' || mode === 'lensExpanded') {
        setPointer(pt);
      }
    },
    [mode],
  );

  const applyClickZoomToggle = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (chartMagnifierPrefersReducedMotion()) return;
      const host = anchorRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const pt = pointerFromEvent(e, rect);
      e.preventDefault();
      e.stopPropagation();
      hoverPortalHoverRef.current = false;

      if (mode === 'hoverPortal') {
        setHoverRect(null);
        setPointer(pt);
        setMode('lensCollapsed');
        return;
      }
      if (mode === 'lensCollapsed') {
        setPointer(pt);
        setMode('lensExpanded');
        return;
      }
      if (mode === 'lensExpanded') {
        setPointer(pt);
        setMode('lensCollapsed');
      }
    },
    [mode],
  );

  const onFocus = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion() || mode !== 'idle') return;
    const el = anchorRef.current;
    if (el) setHoverRect(el.getBoundingClientRect());
    setMode('hoverPortal');
  }, [mode]);

  const onBlur = useCallback(() => {
    resetAll();
  }, [resetAll]);

  const cursorClass =
    mode === 'lensExpanded'
      ? 'cursor-none'
      : mode === 'lensCollapsed'
        ? 'cursor-pointer'
        : HOVER_ZOOM_INTERACTIVE;

  const showHoverPortal =
    mode === 'hoverPortal' && hoverRect && typeof document !== 'undefined' && !chartMagnifierPrefersReducedMotion();

  const showCollapsedLens = mode === 'lensCollapsed' && pointer;
  const showExpandedLens = mode === 'lensExpanded' && pointer;

  return (
    <>
      <div
        ref={anchorRef}
        tabIndex={0}
        role={role}
        aria-label={ariaLabel}
        title={title}
        className={`${cursorClass} ${className}`.trim()}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseMove={onMouseMove}
        onClick={applyClickZoomToggle}
        onFocus={onFocus}
        onBlur={onBlur}
        {...anchorDataAttribute}
      >
        {children}
      </div>
      {showHoverPortal
        ? createPortal(
            <div
              className="fixed z-[300] cursor-pointer motion-reduce:hidden"
              style={{
                left: hoverRect.left + hoverRect.width / 2,
                top: hoverRect.top + hoverRect.height / 2,
                width: hoverRect.width,
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
              }}
              aria-hidden
              onMouseEnter={() => {
                hoverPortalHoverRef.current = true;
              }}
              onMouseLeave={() => {
                hoverPortalHoverRef.current = false;
                resetAll();
              }}
              onClick={applyClickZoomToggle}
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
      {showCollapsedLens ? (
        <ChartMagnifierLensPortal
          variant="collapsed"
          clientX={pointer.clientX}
          clientY={pointer.clientY}
          lensDiameterCm={CHART_MAGNIFIER_COLLAPSED_LENS_CM}
          hostSize={hostSize}
          localX={pointer.localX}
          localY={pointer.localY}
          magnify={CHART_MAGNIFIER_ZOOM}
        />
      ) : null}
      {showExpandedLens ? (
        <ChartMagnifierLensPortal
          variant="expanded"
          clientX={pointer.clientX}
          clientY={pointer.clientY}
          lensDiameterCm={CHART_MAGNIFIER_LENS_DIAMETER_CM}
          hostSize={hostSize}
          localX={pointer.localX}
          localY={pointer.localY}
          magnify={CHART_MAGNIFIER_ZOOM}
          magnified={overlayNode}
        />
      ) : null}
    </>
  );
}
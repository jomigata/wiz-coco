'use client';

import { useCallback, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { chartMagnifierPrefersReducedMotion } from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

const HOVER_ZOOM_INTERACTIVE =
  'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

/**
 * 막대 개요 차트 — 차트에 들어오면 확대, 클릭으로 확대·축소 토글, 차트 밖으로 나가면 원복.
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대 · 클릭하면 확대·축소 · 벗어나면 원래 크기',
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
  const zoomPortalRef = useRef<HTMLDivElement>(null);
  const hitLayerRef = useRef<HTMLDivElement>(null);
  const pointerInsideChartRef = useRef(false);
  const leaveChartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inChart, setInChart] = useState(false);
  const [zoomExpanded, setZoomExpanded] = useState(false);
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);

  const overlayNode = overlay ?? children;

  const syncZoomRect = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion()) return;
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const cancelLeaveChartTimer = useCallback(() => {
    if (leaveChartTimerRef.current !== null) {
      clearTimeout(leaveChartTimerRef.current);
      leaveChartTimerRef.current = null;
    }
  }, []);

  const isPointerOverChartSurface = useCallback(() => {
    return Boolean(
      anchorRef.current?.matches(':hover') ||
        zoomPortalRef.current?.matches(':hover') ||
        hitLayerRef.current?.matches(':hover'),
    );
  }, []);

  const resetChartZoom = useCallback(() => {
    cancelLeaveChartTimer();
    pointerInsideChartRef.current = false;
    setInChart(false);
    setZoomExpanded(false);
    setZoomRect(null);
  }, [cancelLeaveChartTimer]);

  const scheduleLeaveChartCheck = useCallback(() => {
    cancelLeaveChartTimer();
    leaveChartTimerRef.current = setTimeout(() => {
      leaveChartTimerRef.current = null;
      if (!isPointerOverChartSurface()) resetChartZoom();
    }, 0);
  }, [cancelLeaveChartTimer, isPointerOverChartSurface, resetChartZoom]);

  const enterChartSurface = useCallback(() => {
    cancelLeaveChartTimer();
    syncZoomRect();
    const enteredFromOutside = !pointerInsideChartRef.current;
    pointerInsideChartRef.current = true;
    setInChart(true);
    if (enteredFromOutside) setZoomExpanded(true);
  }, [cancelLeaveChartTimer, syncZoomRect]);

  const toggleZoomExpanded = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (chartMagnifierPrefersReducedMotion()) return;
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pointerInsideChartRef.current = true;
      setInChart(true);
      syncZoomRect();
      setZoomExpanded((prev) => !prev);
    },
    [syncZoomRect],
  );

  const onFocus = useCallback(() => {
    pointerInsideChartRef.current = true;
    setInChart(true);
    syncZoomRect();
    setZoomExpanded(true);
  }, [syncZoomRect]);

  const onBlur = useCallback(() => {
    resetChartZoom();
  }, [resetChartZoom]);

  const showPortal =
    zoomExpanded &&
    zoomRect &&
    typeof document !== 'undefined' &&
    !chartMagnifierPrefersReducedMotion();

  const showCollapsedHitLayer =
    inChart &&
    !zoomExpanded &&
    zoomRect &&
    typeof document !== 'undefined' &&
    !chartMagnifierPrefersReducedMotion();

  return (
    <>
      <div
        ref={anchorRef}
        tabIndex={0}
        role={role}
        aria-label={ariaLabel}
        title={title}
        className={`${HOVER_ZOOM_INTERACTIVE} ${className}`.trim()}
        onMouseEnter={enterChartSurface}
        onMouseLeave={scheduleLeaveChartCheck}
        onPointerDown={toggleZoomExpanded}
        onFocus={onFocus}
        onBlur={onBlur}
        {...anchorDataAttribute}
      >
        {children}
      </div>
      {showPortal
        ? createPortal(
            <div
              ref={zoomPortalRef}
              className="fixed z-[300] cursor-pointer touch-none motion-reduce:hidden"
              style={{
                left: zoomRect.left + zoomRect.width / 2,
                top: zoomRect.top + zoomRect.height / 2,
                width: zoomRect.width,
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
              }}
              aria-hidden
              onMouseEnter={enterChartSurface}
              onMouseLeave={scheduleLeaveChartCheck}
              onPointerDown={toggleZoomExpanded}
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
      {showCollapsedHitLayer
        ? createPortal(
            <div
              ref={hitLayerRef}
              className="fixed z-[299] cursor-pointer touch-none motion-reduce:hidden"
              style={{
                left: zoomRect.left,
                top: zoomRect.top,
                width: zoomRect.width,
                height: zoomRect.height,
              }}
              aria-hidden
              onMouseEnter={enterChartSurface}
              onMouseLeave={scheduleLeaveChartCheck}
              onPointerDown={toggleZoomExpanded}
            />,
            document.body,
          )
        : null}
    </>
  );
}
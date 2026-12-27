'use client';

import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { chartMagnifierPrefersReducedMotion } from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

const HOVER_ZOOM_INTERACTIVE =
  'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

/**
 * 막대 개요 차트 — 마우스 오버 시 확대, 영역 안에서 클릭으로 확대/축소 토글, 이탈 시 항상 원래 크기.
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대 · 클릭하면 확대/축소 · 벗어나면 원래 크기',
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
  const portalHoverRef = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);

  const overlayNode = overlay ?? children;

  const resetAll = useCallback(() => {
    portalHoverRef.current = false;
    setExpanded(false);
    setZoomRect(null);
  }, []);

  const syncZoomRect = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion()) return;
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const onMouseEnter = useCallback(() => {
    syncZoomRect();
    setExpanded(true);
  }, [syncZoomRect]);

  const onMouseLeave = useCallback(() => {
    if (portalHoverRef.current) return;
    resetAll();
  }, [resetAll]);

  const toggleExpanded = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (chartMagnifierPrefersReducedMotion()) return;
      e.preventDefault();
      e.stopPropagation();
      setExpanded((prev) => {
        const next = !prev;
        if (next) syncZoomRect();
        return next;
      });
    },
    [syncZoomRect],
  );

  const onFocus = useCallback(() => {
    syncZoomRect();
    setExpanded(true);
  }, [syncZoomRect]);

  const onBlur = useCallback(() => {
    resetAll();
  }, [resetAll]);

  const showPortal =
    expanded &&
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
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={toggleExpanded}
        onFocus={onFocus}
        onBlur={onBlur}
        {...anchorDataAttribute}
      >
        {children}
      </div>
      {showPortal
        ? createPortal(
            <div
              className="fixed z-[300] cursor-pointer motion-reduce:hidden"
              style={{
                left: zoomRect.left + zoomRect.width / 2,
                top: zoomRect.top + zoomRect.height / 2,
                width: zoomRect.width,
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
              }}
              aria-hidden
              onMouseEnter={() => {
                portalHoverRef.current = true;
              }}
              onMouseLeave={() => {
                portalHoverRef.current = false;
                resetAll();
              }}
              onClick={toggleExpanded}
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
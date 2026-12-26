'use client';

import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { chartMagnifierPrefersReducedMotion } from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

const HOVER_ZOOM_INTERACTIVE =
  'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

/**
 * 막대 개요 차트 — 마우스 오버 시 카드 확대(손가락 커서), 클릭 또는 영역 밖으로 나가면 원래 크기.
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대 · 클릭하거나 벗어나면 원래 크기',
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
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);

  const overlayNode = overlay ?? children;

  const clearZoom = useCallback(() => {
    hoverPortalHoverRef.current = false;
    setZoomRect(null);
  }, []);

  const showZoom = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion()) return;
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const onMouseLeave = useCallback(() => {
    if (hoverPortalHoverRef.current) return;
    clearZoom();
  }, [clearZoom]);

  const onDismiss = useCallback((e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    clearZoom();
  }, [clearZoom]);

  const showPortal =
    zoomRect && typeof document !== 'undefined' && !chartMagnifierPrefersReducedMotion();

  return (
    <>
      <div
        ref={anchorRef}
        tabIndex={0}
        role={role}
        aria-label={ariaLabel}
        title={title}
        className={`${HOVER_ZOOM_INTERACTIVE} ${className}`.trim()}
        onMouseEnter={showZoom}
        onMouseLeave={onMouseLeave}
        onClick={onDismiss}
        onFocus={showZoom}
        onBlur={clearZoom}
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
                hoverPortalHoverRef.current = true;
              }}
              onMouseLeave={() => {
                hoverPortalHoverRef.current = false;
                clearZoom();
              }}
              onClick={onDismiss}
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
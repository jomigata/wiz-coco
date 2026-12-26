'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

const HOVER_ZOOM_INTERACTIVE =
  'cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

function overviewChartPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 스크롤·overflow에 잘리지 않도록 본문은 고정 두고 호버 시 fixed 포털로 확대 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대',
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
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);

  const syncZoomRect = useCallback(() => {
    if (overviewChartPrefersReducedMotion()) return;
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const clearZoomRect = useCallback(() => {
    setZoomRect(null);
  }, []);

  const overlayNode = overlay ?? children;

  return (
    <>
      <div
        ref={anchorRef}
        tabIndex={0}
        role={role}
        aria-label={ariaLabel}
        title={title}
        className={`${HOVER_ZOOM_INTERACTIVE} ${className}`.trim()}
        onMouseEnter={syncZoomRect}
        onMouseLeave={clearZoomRect}
        onFocus={syncZoomRect}
        onBlur={clearZoomRect}
        {...anchorDataAttribute}
      >
        {children}
      </div>
      {zoomRect && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[300] motion-reduce:hidden"
              style={{
                left: zoomRect.left + zoomRect.width / 2,
                top: zoomRect.top + zoomRect.height / 2,
                width: zoomRect.width,
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
              }}
              aria-hidden
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
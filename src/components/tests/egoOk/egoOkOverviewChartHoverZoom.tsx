'use client';

import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { chartMagnifierPrefersReducedMotion } from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = 1.42;

const HOVER_ZOOM_INTERACTIVE =
  'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

/**
 * 막대 개요 차트 — 호버 시 fixed 포털 확대(오늘 수정 전과 동일), 손가락 커서.
 * 클릭으로 확대 고정·해제 토글(고정 시 마우스가 벗어나도 유지).
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = EGO_OK_OVERVIEW_CHART_ZOOM_SCALE,
  role = 'img',
  ariaLabel,
  title = '마우스를 올리면 확대 · 클릭하면 확대 고정/해제',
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
  const [pinned, setPinned] = useState(false);
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);

  const overlayNode = overlay ?? children;

  const syncZoomRect = useCallback(() => {
    if (chartMagnifierPrefersReducedMotion()) return;
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const clearZoomRect = useCallback(() => {
    setZoomRect(null);
  }, []);

  const onMouseEnter = useCallback(() => {
    syncZoomRect();
  }, [syncZoomRect]);

  const onMouseLeave = useCallback(() => {
    if (pinned) return;
    clearZoomRect();
  }, [pinned, clearZoomRect]);

  const togglePinnedZoom = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (chartMagnifierPrefersReducedMotion()) return;
      e.preventDefault();
      e.stopPropagation();
      if (pinned) {
        setPinned(false);
        const el = anchorRef.current;
        if (el?.matches(':hover')) {
          setZoomRect(el.getBoundingClientRect());
        } else {
          clearZoomRect();
        }
        return;
      }
      syncZoomRect();
      setPinned(true);
    },
    [pinned, syncZoomRect, clearZoomRect],
  );

  const onFocus = useCallback(() => {
    syncZoomRect();
  }, [syncZoomRect]);

  const onBlur = useCallback(() => {
    setPinned(false);
    clearZoomRect();
  }, [clearZoomRect]);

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
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={togglePinnedZoom}
        onFocus={onFocus}
        onBlur={onBlur}
        {...anchorDataAttribute}
      >
        {children}
      </div>
      {showPortal
        ? createPortal(
            <div
              className={`fixed z-[300] motion-reduce:hidden ${
                pinned ? 'cursor-pointer' : 'pointer-events-none'
              }`}
              style={{
                left: zoomRect.left + zoomRect.width / 2,
                top: zoomRect.top + zoomRect.height / 2,
                width: zoomRect.width,
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
              }}
              aria-hidden
              onClick={pinned ? togglePinnedZoom : undefined}
            >
              {overlayNode}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
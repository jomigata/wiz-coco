'use client';

import { type ReactNode } from 'react';
import {
  CHART_MAGNIFIER_LENS_DIAMETER_CM,
  CHART_MAGNIFIER_ZOOM,
  EgoOkMouseFollowMagnifier,
} from '@/components/tests/egoOk/egoOkChartMouseMagnifier';

/** @deprecated use CHART_MAGNIFIER_ZOOM — kept for import compatibility */
export const EGO_OK_OVERVIEW_CHART_ZOOM_SCALE = CHART_MAGNIFIER_ZOOM;

const DEFAULT_LENS_TITLE = '마우스를 움직이면 돋보기로 확대됩니다';

/**
 * 막대 개요 차트 — 인생태도와 동일한 마우스 추적 렌즈 돋보기.
 */
export function EgoOkOverviewChartHoverZoom({
  children,
  overlay,
  className = '',
  zoomScale = CHART_MAGNIFIER_ZOOM,
  role = 'img',
  ariaLabel,
  title = DEFAULT_LENS_TITLE,
  anchorDataAttribute,
}: {
  children: ReactNode;
  overlay?: ReactNode;
  className?: string;
  /** 렌즈 내부 배율 (구 hover 확대 배율 prop 이름 유지) */
  zoomScale?: number;
  role?: string;
  ariaLabel?: string;
  title?: string;
  anchorDataAttribute?: Record<string, string>;
}) {
  const magnified = overlay ?? children;

  return (
    <div role={role} aria-label={ariaLabel} title={title} {...anchorDataAttribute}>
      <EgoOkMouseFollowMagnifier
        className={className}
        magnified={magnified}
        magnify={zoomScale}
        lensDiameterCm={CHART_MAGNIFIER_LENS_DIAMETER_CM}
        title={title}
      >
        {children}
      </EgoOkMouseFollowMagnifier>
    </div>
  );
}
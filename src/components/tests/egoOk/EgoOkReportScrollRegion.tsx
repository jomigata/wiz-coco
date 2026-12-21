'use client';

import { useRef, type ReactNode, type RefObject } from 'react';
import EdgeScrollHintOverlay from '@/components/tests/egoOk/EdgeScrollHintOverlay';
import { useMouseEdgeAutoScroll, useScrollEdgeHints } from '@/lib/useMouseEdgeAutoScroll';

type Props = {
  children: ReactNode;
  /** relative 래퍼 — 테두리·여백 등 */
  className?: string;
  /** overflow 스크롤 영역 */
  scrollClassName?: string;
  axes?: 'both' | 'horizontal' | 'vertical';
  enabled?: boolean;
  pinEdges?: boolean;
  regionTopRef?: RefObject<HTMLElement | null>;
  /** 외부에서 패널 스크롤러 ref 연결 (탭 셸 앵커 스크롤 등) */
  scrollRef?: RefObject<HTMLDivElement | null>;
  /** `data-ego-ok-report-panel-scroll` 등 스크롤 엘리먼트 data 속성 */
  scrollDataAttrs?: Record<string, string | undefined>;
};

/** 이고오케이 리포트 — 스크롤 가능 시 가장자리 화살표 + 근접 가속 자동 스크롤 */
export default function EgoOkReportScrollRegion({
  children,
  className = '',
  scrollClassName = '',
  axes = 'both',
  enabled = true,
  pinEdges = false,
  regionTopRef,
  scrollRef: externalScrollRef,
  scrollDataAttrs,
}: Props) {
  const internalScrollRef = useRef<HTMLDivElement>(null);
  const scrollRef = externalScrollRef ?? internalScrollRef;

  useMouseEdgeAutoScroll(scrollRef, enabled, regionTopRef, {
    panelOnly: true,
    horizontalOnly: axes === 'horizontal',
    verticalOnly: axes === 'vertical',
  });
  const hints = useScrollEdgeHints(scrollRef, enabled, regionTopRef);

  const wrapperClass = className ? `relative ${className}` : 'relative h-full min-h-0';

  return (
    <div className={wrapperClass}>
      <div ref={scrollRef} className={scrollClassName} {...scrollDataAttrs}>
        {children}
      </div>
      <EdgeScrollHintOverlay hints={hints} axes={axes} pinEdges={pinEdges} />
    </div>
  );
}
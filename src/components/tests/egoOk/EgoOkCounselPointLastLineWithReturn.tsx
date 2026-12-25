'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { EgoOkScaleAnalysisShortcutLink } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
} from '@/components/tests/egoOk/egoOkReportReadable';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 상담 포인트 마지막 줄 — 줄바꿈 시 돌아가기는 마지막 텍스트 줄의 오른쪽 끝 */
export function EgoOkCounselPointLastLineWithReturn({
  scaleId,
  compact = false,
  children,
  className = '',
}: {
  scaleId: EgoScaleId;
  compact?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const hangRef = useRef<HTMLSpanElement>(null);
  const [hangOnOwnLine, setHangOnOwnLine] = useState(false);

  const measure = useCallback(() => {
    const textEl = textRef.current;
    const hangEl = hangRef.current;
    if (!textEl || !hangEl) return;
    const textRect = textEl.getBoundingClientRect();
    const hangRect = hangEl.getBoundingClientRect();
    if (textRect.width < 1 || textRect.height < 1) return;
    const lineHeight = Math.max(hangRect.height, 14);
    const lastLineTop = textRect.bottom - lineHeight;
    const onLastTextLine =
      hangRect.top <= lastLineTop + 3 && hangRect.top >= lastLineTop - 3;
    const onLineBelowText =
      hangRect.top >= textRect.bottom - 2 && hangRect.top <= textRect.bottom + lineHeight;
    setHangOnOwnLine(onLineBelowText && !onLastTextLine);
  }, []);

  useLayoutEffect(() => {
    measure();
    const root = containerRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    if (textRef.current) ro.observe(textRef.current);
    return () => ro.disconnect();
  }, [measure, children, compact]);

  useLayoutEffect(() => {
    if (!hangOnOwnLine) return;
    requestAnimationFrame(() => measure());
  }, [hangOnOwnLine, measure]);

  return (
    <div
      ref={containerRef}
      className={`w-full text-left text-slate-200 [word-break:keep-all] ${bodyLead} ${className}`.trim()}
    >
      <span ref={textRef} className="inline min-w-0 align-baseline">
        {children}
      </span>
      <span className="inline-block w-[0.35rem] shrink-0" aria-hidden />
      <span
        ref={hangRef}
        className={
          hangOnOwnLine
            ? 'mt-0.5 block w-full text-right'
            : 'inline whitespace-nowrap align-baseline'
        }
      >
        <EgoOkScaleAnalysisShortcutLink scaleId={scaleId} compact={compact} />
      </span>
    </div>
  );
}
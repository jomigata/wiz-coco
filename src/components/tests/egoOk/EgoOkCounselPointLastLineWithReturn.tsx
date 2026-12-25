'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { EgoOkScaleAnalysisShortcutLink } from '@/components/tests/egoOk/EgoOkScaleAnalysisShortcutLink';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
} from '@/components/tests/egoOk/egoOkReportReadable';
import type { EgoScaleId } from '@/lib/egoOkScoring';

const HANG_GAP_PX = 6;

function lastTextLineRect(textEl: HTMLElement): DOMRect | null {
  const range = document.createRange();
  range.selectNodeContents(textEl);
  const rects = range.getClientRects();
  if (!rects.length) return null;
  return rects[rects.length - 1] ?? null;
}

/** 상담 포인트 마지막 줄 — 줄바꿈된 문장의 마지막 줄 텍스트 끝(또는 그 줄 우측)에 돌아가기 */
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
  const [hangStyle, setHangStyle] = useState<CSSProperties>({
    position: 'absolute',
    left: 0,
    top: 0,
    visibility: 'hidden',
  });
  const [blockPadBottom, setBlockPadBottom] = useState(0);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    const hangEl = hangRef.current;
    if (!container || !textEl || !hangEl) return;

    const lastLine = lastTextLineRect(textEl);
    if (!lastLine || lastLine.width < 1) {
      setHangStyle({ position: 'absolute', left: 0, top: 0, visibility: 'hidden' });
      setBlockPadBottom(0);
      return;
    }

    const cRect = container.getBoundingClientRect();
    const hangWidth = hangEl.offsetWidth;
    const hangHeight = hangEl.offsetHeight;
    if (hangWidth < 1) return;

    const textEndX = lastLine.right - cRect.left;
    const lastLineTop = lastLine.top - cRect.top;
    const lastLineBottom = lastLine.bottom - cRect.top;

    let left = textEndX + HANG_GAP_PX;
    const top = lastLineTop;

    if (left + hangWidth > cRect.width + 0.5) {
      left = Math.max(0, cRect.width - hangWidth);
    }

    const hangBottom = top + hangHeight;
    setBlockPadBottom(hangBottom > lastLineBottom ? Math.ceil(hangBottom - lastLineBottom) + 2 : 0);

    setHangStyle({
      position: 'absolute',
      left: `${left}px`,
      top: `${top}px`,
      visibility: 'visible',
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const root = containerRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    if (textRef.current) ro.observe(textRef.current);
    if (hangRef.current) ro.observe(hangRef.current);
    return () => ro.disconnect();
  }, [measure, children, compact]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full text-left text-slate-200 [word-break:keep-all] ${bodyLead} ${className}`.trim()}
      style={blockPadBottom > 0 ? { paddingBottom: blockPadBottom } : undefined}
    >
      <span ref={textRef} className="inline min-w-0 align-baseline">
        {children}
      </span>
      <span ref={hangRef} className="z-[1] whitespace-nowrap" style={hangStyle}>
        <EgoOkScaleAnalysisShortcutLink scaleId={scaleId} compact={compact} />
      </span>
    </div>
  );
}
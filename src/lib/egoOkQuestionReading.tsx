'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  applyCommaParagraphReflow,
  applyOptionalLineBreaks,
  collapseOptionalLineBreaks,
  estimateCharsPerLine,
} from '@/lib/egoOkQuestionBreaks';
import {
  EGO_OK_READING_FONT_PX,
  EGO_OK_READING_LINE_CLASS,
  EGO_OK_READING_LINE_GAP_EM,
  EGO_OK_READING_WRAPPER_CLASS,
  egoOkReadingTextStyle,
} from '@/lib/egoOkQuestionReadingStyles';

const MIN_LINES_TO_STRIP = 3;

/** 쉼표 뒤는 얇은 공백(U+2009), 쉼표 앞 일반 공백은 유지 */
function formatCommaSpacing(text: string): string {
  return text.replace(/, /g, ',\u2009');
}

function countTextNodeLines(textNode: Text): number {
  const range = document.createRange();
  range.selectNodeContents(textNode);
  return Math.max(1, range.getClientRects().length);
}

/** 화면과 같은 블록 줄 구조로만 줄 수 측정 (표시 상태와 되먹임 없음) */
export function measureLineCountOffscreen(widthPx: number, textWithBreaks: string): number {
  if (widthPx <= 0) return 1;

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: `${widthPx}px`,
    visibility: 'hidden',
    pointerEvents: 'none',
  });

  const probe = document.createElement('div');
  probe.className = `${EGO_OK_READING_WRAPPER_CLASS} text-center`;
  Object.assign(probe.style, {
    width: `${widthPx}px`,
    textAlign: 'center',
    ...egoOkReadingTextStyle(EGO_OK_READING_FONT_PX),
  });

  const stack = document.createElement('div');
  Object.assign(stack.style, {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: `${EGO_OK_READING_LINE_GAP_EM}em`,
    width: '100%',
  });

  const formatted = formatCommaSpacing(textWithBreaks);
  for (const segment of formatted.split('\n')) {
    const line = document.createElement('div');
    line.className = EGO_OK_READING_LINE_CLASS;
    line.textContent = segment;
    stack.appendChild(line);
  }

  probe.appendChild(stack);
  host.appendChild(probe);
  document.body.appendChild(host);

  let lines = 0;
  stack.querySelectorAll('div').forEach((line) => {
    const textNode = line.firstChild;
    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      lines += countTextNodeLines(textNode as Text);
    }
  });

  host.remove();
  return Math.max(1, lines);
}

/** 저장된 줄바꿈 우선; 좁은 화면에서는 쉼표·단락 단위로 2줄(필요 시 3줄 이상) 재배치 */
function resolveReadingDisplayText(widthPx: number, readingText: string): string {
  const flowText = collapseOptionalLineBreaks(readingText);
  const lineMax = estimateCharsPerLine(widthPx);
  const stored = applyOptionalLineBreaks(readingText);

  const storedLines = measureLineCountOffscreen(widthPx, stored);
  if (stored.includes('\n') && storedLines < MIN_LINES_TO_STRIP) {
    return stored;
  }

  return applyCommaParagraphReflow(flowText, lineMax);
}

const STACK_STYLE: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: `${EGO_OK_READING_LINE_GAP_EM}em`,
  width: '100%',
};

function LineBlocks({ text }: { text: string }) {
  const lines = formatCommaSpacing(text).split('\n');
  return (
    <div style={STACK_STYLE}>
      {lines.map((line, index) => (
        <div key={`${index}-${line.slice(0, 16)}`} className={EGO_OK_READING_LINE_CLASS}>
          {line}
        </div>
      ))}
    </div>
  );
}

/** 이고·오케이 99문항 — 고딕·의미 단위 줄·쉼표(,) 간격 */
export function EgoOkQuestionReading({ readingText }: { readingText: string }) {
  const [displayText, setDisplayText] = useState(() => applyOptionalLineBreaks(readingText));
  const rootRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(0);

  const wrapperStyle: CSSProperties = {
    ...egoOkReadingTextStyle(EGO_OK_READING_FONT_PX),
    fontSize: 'clamp(17px, 4.1vw, 19px)',
  };

  useLayoutEffect(() => {
    setDisplayText(applyOptionalLineBreaks(readingText));
    widthRef.current = 0;
  }, [readingText]);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const decide = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      if (widthRef.current === width) return;
      widthRef.current = width;
      const next = resolveReadingDisplayText(width, readingText);
      setDisplayText((prev) => (prev === next ? prev : next));
    };

    decide();
    const ro = new ResizeObserver(decide);
    ro.observe(el);
    return () => ro.disconnect();
  }, [readingText]);

  return (
    <div
      ref={rootRef}
      className={`${EGO_OK_READING_WRAPPER_CLASS} text-center`}
      style={wrapperStyle}
    >
      <LineBlocks text={displayText} />
    </div>
  );
}
import { printHtmlViaIframe } from '@/lib/assessmentReportPrint';
import {
  buildScreenRelativePrintLayout,
  type EgoOkReportPrintBlockInput,
  type PrintLayoutCanvas,
} from '@/lib/egoOkReportBlockPrintLayout';
import {
  applyPrintWhiteBlackTheme,
  inlineComputedStylesForPrint,
} from '@/lib/egoOkReportBlockPrintStyles';

const PRINT_SELECTION_PRINTER_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%230369a1" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 9V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V9m-12 0h12m-12 0A2.5 2.5 0 0 0 3.5 11.5v5A1.5 1.5 0 0 0 5 18h1.5V21h11V18H19a1.5 1.5 0 0 0 1.5-1.5v-5A2.5 2.5 0 0 0 18 9m-7.5 9h3"/></svg>',
);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyPrintSelectionChrome(clone: HTMLElement): void {
  const host =
    clone.matches('[data-ego-ok-print-block]')
      ? clone
      : clone.querySelector('[data-ego-ok-print-block]');
  if (host instanceof HTMLElement) {
    host.classList.add('ego-ok-print-selection-chrome');
  } else {
    clone.classList.add('ego-ok-print-selection-chrome');
  }
}

export function preparePrintableClone(
  source: HTMLElement,
  options?: { layoutWidthPx?: number },
): HTMLElement {
  const clone = source.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-ego-ok-print-collapsed-fallback]').forEach((el) => {
    if (el instanceof HTMLElement) el.classList.remove('hidden');
  });
  clone.querySelectorAll('[data-ego-ok-no-print]').forEach((el) => el.remove());
  clone.querySelectorAll('button, [role="button"]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.dataset.egoOkKeepInPrint === 'true') return;
    el.remove();
  });
  inlineComputedStylesForPrint(source, clone);
  stripChartMagnifierForPrint(clone);
  stabilizePrintBlockLayout(clone, options?.layoutWidthPx);
  clone.querySelectorAll('[data-ego-ok-print-exclude="true"]').forEach((el) => el.remove());
  applyPrintWhiteBlackTheme(clone);
  if (options?.layoutWidthPx && options.layoutWidthPx > 0) {
    clone.style.width = `${options.layoutWidthPx}px`;
    clone.style.maxWidth = `${options.layoutWidthPx}px`;
    clone.style.minWidth = `${options.layoutWidthPx}px`;
    clone.style.flexShrink = '0';
  }
  applyPrintSelectionChrome(clone);
  return clone;
}

/** 돋보기·고정 위치 래퍼 제거 — 막대 카드만 인쇄 */
function stripChartMagnifierForPrint(clone: HTMLElement): void {
  clone.querySelectorAll('[data-ego-ok-print-preserve-colors]').forEach((root) => {
    if (!(root instanceof HTMLElement)) return;
    const surface = root.querySelector('[data-ego-ok-inner-mind-chart-surface]');
    if (surface instanceof HTMLElement) {
      root.replaceChildren(surface);
    }
    root.style.position = 'relative';
    root.style.width = '16.75rem';
    root.style.maxWidth = '100%';
    root.style.overflow = 'visible';
  });
}

function stabilizePrintBlockLayout(clone: HTMLElement, fixedWidthPx?: number): void {
  if (!fixedWidthPx) {
    const screenFidelity = clone.hasAttribute('data-ego-ok-print-screen-fidelity');
    clone.style.width = '100%';
    clone.style.maxWidth = '100%';
    clone.style.minWidth = screenFidelity ? '100%' : '0';
  }
  clone.style.writingMode = 'horizontal-tb';
  clone.querySelectorAll('*').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.style.writingMode && el.style.writingMode !== 'horizontal-tb') {
      el.style.writingMode = 'horizontal-tb';
    }
    const pos = el.style.position;
    if (pos === 'fixed' || pos === 'sticky') {
      el.style.position = 'relative';
    }
  });
}

type PrintSection = { title: string; subtitle?: string; html: string };

function printLayoutStyles(): string {
  return `
    .ego-ok-print-selection-chrome {
      position: relative !important;
      box-sizing: border-box !important;
      border: 2px solid #38bdf8 !important;
      border-radius: 10px !important;
      padding: 8px !important;
      background: #ffffff !important;
    }
  .ego-ok-print-selection-chrome::after {
    content: '';
    position: absolute;
    top: 6px;
    right: 6px;
    width: 24px;
    height: 24px;
    border: 1px solid #7dd3fc;
    border-radius: 6px;
    background: #e0f2fe url("data:image/svg+xml,${PRINT_SELECTION_PRINTER_SVG}") center / 15px no-repeat;
    z-index: 8;
    pointer-events: none;
  }
  [data-ego-ok-print-section].ego-ok-print-selection-chrome::after {
    top: 4px;
    right: 4px;
  }
  .print-layout-scaler {
    width: 100%;
    overflow: visible;
    margin: 12px 0 20px;
  }
  .print-layout-canvas {
    position: relative;
    margin: 0 auto;
    transform-origin: top left;
  }
  .print-layout-item {
    position: absolute;
    box-sizing: border-box;
  }
  .print-layout-item > .ego-ok-print-selection-chrome,
  .print-layout-item > [data-ego-ok-print-block] {
    width: 100% !important;
    min-height: 100%;
    box-sizing: border-box;
  }
  `;
}

function buildCanvasPrintBody(canvas: PrintLayoutCanvas, preparedHtml: string[]): string {
  const itemsHtml = canvas.items
    .map((item, index) => {
      const html = preparedHtml[index] ?? '';
      return `<div class="print-layout-item" style="left:${item.x}px;top:${item.y}px;width:${item.width}px;min-height:${item.height}px;">${html}</div>`;
    })
    .join('\n');
  const scaledW = canvas.width * canvas.scale;
  const scaledH = canvas.height * canvas.scale;
  return `
  <div class="print-layout-scaler" style="height:${scaledH}px;">
    <div class="print-layout-canvas" style="width:${canvas.width}px;height:${canvas.height}px;transform:scale(${canvas.scale});">
      ${itemsHtml}
    </div>
  </div>`;
}

function buildMultiBlockPrintHtml(
  reportLabel: string,
  sections: PrintSection[],
  extraCss: string,
  canvasBody?: string,
): string {
  const generatedAt = new Date().toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const bodySections = sections
    .map(
      (sec) => `
    <section class="print-block">
      <h2>${escapeHtml(sec.title)}</h2>
      ${sec.subtitle ? `<p class="print-block-sub">${escapeHtml(sec.subtitle)}</p>` : ''}
      <div class="print-block-body">${sec.html}</div>
    </section>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(reportLabel)} · 인쇄</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body {
      font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif;
      background: #ffffff !important;
      color: #000000 !important;
      font-size: 11pt;
      line-height: 1.55;
      margin: 0;
    }
    .meta { font-size: 9pt; color: #333 !important; margin-bottom: 14px; }
    h1 { font-size: 15pt; margin: 0 0 12px; color: #000 !important; }
    .print-block {
      margin-bottom: 20px;
      padding: 12px 14px;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      background: #fff !important;
      page-break-inside: avoid;
    }
    .print-block h2 {
      font-size: 12pt;
      margin: 0 0 6px;
      color: #000 !important;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 4px;
    }
    .print-block-sub { font-size: 10pt; color: #333 !important; margin: 0 0 10px; }
    .print-block-body {
      width: 100% !important;
      max-width: 100% !important;
      overflow: visible !important;
      writing-mode: horizontal-tb !important;
      background: transparent !important;
    }
    .print-block-body * {
      writing-mode: horizontal-tb !important;
    }
    .print-block-body [data-ego-ok-print-block] {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-block-body [data-ego-ok-print-block]:not([data-ego-ok-print-preserve-colors]),
    .print-block-body [data-ego-ok-print-block]:not([data-ego-ok-print-preserve-colors]) *:not(svg):not(svg *) {
      color: #000000 !important;
    }
    .print-block-body [data-ego-ok-print-block]:not([data-ego-ok-print-preserve-colors]) *:not([data-ego-ok-inner-mind-chart-surface]):not([data-ego-ok-inner-mind-chart-surface] *):not([data-ego-ok-print-keep-color]) {
      background-color: #ffffff !important;
    }
    .print-block-body [data-ego-ok-inner-mind-chart-surface] {
      width: 16.75rem !important;
      max-width: 100% !important;
      margin-left: auto;
      margin-right: auto;
      opacity: 1 !important;
      background: #ffffff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    [data-ego-ok-print-keep-color] {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    ${printLayoutStyles()}
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    ${extraCss}
  </style>
</head>
<body>
  <p class="meta">WizCoCo · ${escapeHtml(reportLabel)} · ${escapeHtml(generatedAt)}</p>
  <h1>${escapeHtml(reportLabel)}</h1>
  ${canvasBody ?? bodySections}
</body>
</html>`;
}

export type { EgoOkReportPrintBlockInput } from '@/lib/egoOkReportBlockPrintLayout';

/** 선택 블록 묶음 인쇄 — 화면 레이아웃(인라인 스타일) + 흰 배경·검은 글씨, 차트 색 유지 */
export function printEgoOkReportDomBlocks(
  input: { reportLabel: string; blocks: EgoOkReportPrintBlockInput[] },
  onAfterPrint?: () => void,
): void {
  if (typeof window === 'undefined' || !input.blocks.length) return;
  const canvas = buildScreenRelativePrintLayout(input.blocks);
  if (canvas) {
    const prepared = canvas.items.map((item) =>
      preparePrintableClone(item.root, { layoutWidthPx: item.width }).outerHTML,
    );
    const canvasBody = buildCanvasPrintBody(canvas, prepared);
    const html = buildMultiBlockPrintHtml(input.reportLabel, [], '', canvasBody);
    printHtmlViaIframe(html, onAfterPrint);
    return;
  }
  const sections = input.blocks.map((block) => {
    const clone = preparePrintableClone(block.root);
    return { title: block.title, subtitle: block.subtitle, html: clone.outerHTML };
  });
  const html = buildMultiBlockPrintHtml(input.reportLabel, sections, '', undefined);
  printHtmlViaIframe(html, onAfterPrint);
}

/** @deprecated 단일 블록 즉시 인쇄 — 다중 선택 바 사용 권장 */
export function printEgoOkReportDomBlock(
  root: HTMLElement,
  options: { title: string; subtitle?: string },
  onAfterPrint?: () => void,
): void {
  printEgoOkReportDomBlocks(
    { reportLabel: options.title, blocks: [{ ...options, root }] },
    onAfterPrint,
  );
}
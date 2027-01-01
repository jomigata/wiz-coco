import { printHtmlViaIframe } from '@/lib/assessmentReportPrint';
import {
  buildScreenRelativePrintLayout,
  compressPrintLayoutVertical,
  type EgoOkReportPrintBlockInput,
  type PrintLayoutCanvas,
} from '@/lib/egoOkReportBlockPrintLayout';
import {
  applyPrintWhiteBlackTheme,
  inlineComputedStylesForPrint,
} from '@/lib/egoOkReportBlockPrintStyles';


/** 접힌 패널(hidden) 안 블록 — 인쇄·좌표 측정 전에만 잠시 표시 */
export function revealPrintAncestors(root: HTMLElement): () => void {
  const touched: HTMLElement[] = [];
  let el: HTMLElement | null = root.parentElement;
  while (el) {
    if (el.classList.contains('hidden')) {
      touched.push(el);
      el.classList.remove('hidden');
    }
    el = el.parentElement;
  }
  return () => {
    for (const node of touched) node.classList.add('hidden');
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function removePrintExcludedNodes(clone: HTMLElement): void {
  let removed = true;
  while (removed) {
    removed = false;
    for (const el of Array.from(clone.querySelectorAll('[data-ego-ok-print-exclude="true"]'))) {
      el.remove();
      removed = true;
    }
  }
}

/** exclude 제거 후에도 인라인 height가 남으면 카드 테두리 안에 빈 공간 생김 */
function relaxLayoutHeightsAfterExcludeRemoval(clone: HTMLElement): void {
  const preserveLayout = (el: Element): boolean => {
    if (!(el instanceof HTMLElement)) return true;
    if (el.hasAttribute('data-ego-ok-inner-mind-chart-surface')) return true;
    if (el.hasAttribute('data-ego-ok-print-preserve-colors')) return true;
    return Boolean(el.closest('[data-ego-ok-print-preserve-colors]'));
  };

  clone.querySelectorAll('*').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (preserveLayout(node)) return;
    node.style.setProperty('height', 'auto', 'important');
    node.style.setProperty('min-height', '0', 'important');
    node.style.setProperty('max-height', 'none', 'important');
  });
  if (!preserveLayout(clone)) {
    clone.style.setProperty('height', 'auto', 'important');
    clone.style.setProperty('min-height', '0', 'important');
    clone.style.setProperty('max-height', 'none', 'important');
  }
}

/** 하위 블록 전부 제외된 래퍼 — 인쇄 시 빈 여백·테두리 제거 */
function trimEmptyPrintShells(clone: HTMLElement): void {
  clone.querySelectorAll('[data-ego-ok-print-trim-empty]').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const hasContent = Array.from(node.children).some((child) => {
      if (!(child instanceof HTMLElement)) return false;
      if (child.hasAttribute('data-ego-ok-print-exclude')) return false;
      return child.textContent?.trim() || child.querySelector('img, svg, table, ul, ol');
    });
    if (!hasContent) node.remove();
  });
}

export function preparePrintableClone(
  source: HTMLElement,
  options?: { layoutWidthPx?: number },
): HTMLElement {
  const clone = source.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-ego-ok-print-collapsed-fallback]').forEach((el) => {
    if (el instanceof HTMLElement) el.classList.remove('hidden');
  });
  clone.querySelectorAll('[data-ego-ok-print-only]').forEach((el) => {
    if (el instanceof HTMLElement) {
      el.classList.remove('hidden');
      el.removeAttribute('aria-hidden');
    }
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
  removePrintExcludedNodes(clone);
  trimEmptyPrintShells(clone);
  relaxLayoutHeightsAfterExcludeRemoval(clone);
  applyPrintWhiteBlackTheme(clone);
  if (options?.layoutWidthPx && options.layoutWidthPx > 0) {
    clone.style.width = `${options.layoutWidthPx}px`;
    clone.style.maxWidth = `${options.layoutWidthPx}px`;
    clone.style.minWidth = `${options.layoutWidthPx}px`;
    clone.style.flexShrink = '0';
  }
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
    height: auto !important;
    min-height: 0 !important;
  }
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
      return `<div class="print-layout-item" style="left:${item.x}px;top:${item.y}px;width:${item.width}px;">${html}</div>`;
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
      border: 1px solid #9ca3af !important;
      border-radius: 1rem !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-block-body .border {
      border-color: #d1d5db !important;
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
  const restores = input.blocks.map((block) => revealPrintAncestors(block.root));
  try {
    const canvas = buildScreenRelativePrintLayout(input.blocks);
    if (canvas) {
      const prepared = canvas.items.map((item) => {
        const clone = preparePrintableClone(item.root, { layoutWidthPx: item.width });
        const height = Math.max(clone.scrollHeight, clone.getBoundingClientRect().height, 1);
        return { html: clone.outerHTML, height };
      });
      const canvasWithHeights = compressPrintLayoutVertical({
        ...canvas,
        items: canvas.items.map((item, index) => ({
          ...item,
          height: prepared[index]?.height ?? item.height,
        })),
      });
      const canvasBody = buildCanvasPrintBody(
        canvasWithHeights,
        prepared.map((p) => p.html),
      );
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
  } finally {
    for (const restore of restores) restore();
  }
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
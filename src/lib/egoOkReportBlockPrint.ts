import { printHtmlViaIframe } from '@/lib/assessmentReportPrint';
import {
  applyPrintWhiteBlackTheme,
  inlineComputedStylesForPrint,
} from '@/lib/egoOkReportBlockPrintStyles';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function preparePrintableClone(source: HTMLElement): HTMLElement {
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
  stabilizePrintBlockLayout(clone);
  clone.querySelectorAll('[data-ego-ok-print-exclude="true"]').forEach((el) => el.remove());
  applyPrintWhiteBlackTheme(clone);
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

function stabilizePrintBlockLayout(clone: HTMLElement): void {
  const screenFidelity = clone.hasAttribute('data-ego-ok-print-screen-fidelity');
  clone.style.width = '100%';
  clone.style.maxWidth = '100%';
  clone.style.minWidth = screenFidelity ? '100%' : '0';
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

function buildMultiBlockPrintHtml(
  reportLabel: string,
  sections: PrintSection[],
  extraCss: string,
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
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    ${extraCss}
  </style>
</head>
<body>
  <p class="meta">WizCoCo · ${escapeHtml(reportLabel)} · ${escapeHtml(generatedAt)}</p>
  <h1>${escapeHtml(reportLabel)}</h1>
  ${bodySections}
</body>
</html>`;
}

export type EgoOkReportPrintBlockInput = {
  title: string;
  subtitle?: string;
  root: HTMLElement;
};

/** 선택 블록 묶음 인쇄 — 화면 레이아웃(인라인 스타일) + 흰 배경·검은 글씨, 차트 색 유지 */
export function printEgoOkReportDomBlocks(
  input: { reportLabel: string; blocks: EgoOkReportPrintBlockInput[] },
  onAfterPrint?: () => void,
): void {
  if (typeof window === 'undefined' || !input.blocks.length) return;
  const sections = input.blocks.map((block) => {
    const clone = preparePrintableClone(block.root);
    return { title: block.title, subtitle: block.subtitle, html: clone.outerHTML };
  });
  const html = buildMultiBlockPrintHtml(input.reportLabel, sections, '');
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
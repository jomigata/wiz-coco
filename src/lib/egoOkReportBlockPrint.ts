import { printHtmlViaIframe } from '@/lib/assessmentReportPrint';
import {
  shouldMergeInnerMindInsightsWithSelfHelp,
  shouldMergePolarityInsightsWithSelfHelp,
  sortPrintBlocksByDocumentOrder,
  type EgoOkReportPrintBlockInput,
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

/** 화면에서 숨긴 인쇄 전용·접힘 fallback — 클론 스타일 복사 전 잠시 표시 */
export function revealPrintSurfacesInSubtree(root: HTMLElement): () => void {
  const touched: HTMLElement[] = [];
  root
    .querySelectorAll('[data-ego-ok-print-only], [data-ego-ok-print-collapsed-fallback]')
    .forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      if (!node.classList.contains('hidden')) return;
      touched.push(node);
      node.classList.remove('hidden');
      node.removeAttribute('aria-hidden');
    });
  return () => {
    for (const node of touched) {
      node.classList.add('hidden');
      node.setAttribute('aria-hidden', 'true');
    }
  };
}

function forceRevealedPrintSurfacesVisible(clone: HTMLElement): void {
  clone
    .querySelectorAll('[data-ego-ok-print-only], [data-ego-ok-print-collapsed-fallback]')
    .forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      node.classList.remove('hidden');
      node.removeAttribute('aria-hidden');
      node.style.setProperty('display', 'block', 'important');
    });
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

function isSingleAnalysisSelfHelpRoot(root: HTMLElement): boolean {
  return (
    root.hasAttribute('data-ego-ok-inner-mind-self-help-single') ||
    root.hasAttribute('data-ego-ok-polarity-self-help-single')
  );
}

function innerMindSelfHelpSummaryOnlyForClone(
  root: HTMLElement,
  bundlePrint: boolean | undefined,
): boolean {
  return Boolean(bundlePrint && isSingleAnalysisSelfHelpRoot(root));
}

export function preparePrintableClone(
  source: HTMLElement,
  options?: {
    layoutWidthPx?: number;
    bundlePrint?: boolean;
    /** 전체 인쇄 — 속마음 자율치료는 안내 펼치기 전 요약만 */
    innerMindSelfHelpSummaryOnly?: boolean;
  },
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
  if (options?.bundlePrint) {
    clone.querySelectorAll('[data-ego-ok-print-redundant-in-bundle]').forEach((el) => el.remove());
    if (isSingleAnalysisSelfHelpRoot(clone)) {
      clone
        .querySelectorAll('[data-ego-ok-print-self-help-preface] [data-ego-ok-print-row-header-below-section]')
        .forEach((el) => el.remove());
    }
  }
  const summaryOnly =
    options?.innerMindSelfHelpSummaryOnly ??
    innerMindSelfHelpSummaryOnlyForClone(source, options?.bundlePrint);
  if (summaryOnly) {
    clone.querySelectorAll('[data-ego-ok-print-self-help-detail]').forEach((el) => el.remove());
  }
  if (isSingleAnalysisSelfHelpRoot(clone)) {
    clone
      .querySelectorAll('[data-ego-ok-print-self-help-preface] [data-ego-ok-print-section-label]')
      .forEach((el) => el.remove());
    let keptTopicSummary = false;
    clone.querySelectorAll('[data-ego-ok-print-self-help-summary-card]').forEach((el) => {
      if (!keptTopicSummary && el.closest('[data-ego-ok-print-self-help-preface]')) {
        keptTopicSummary = true;
        return;
      }
      el.remove();
    });
  }
  clone.querySelectorAll('button, [role="button"]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.dataset.egoOkKeepInPrint === 'true') return;
    el.remove();
  });
  inlineComputedStylesForPrint(source, clone);
  forceRevealedPrintSurfacesVisible(clone);
  stripChartMagnifierForPrint(clone);
  stabilizePrintBlockLayout(clone, options?.layoutWidthPx);
  // 블록 루트 인쇄 — 화면 선택 토글(exclude)과 무관하게 이 루트 안은 전부 포함
  clone.querySelectorAll('[data-ego-ok-print-exclude]').forEach((el) => {
    el.removeAttribute('data-ego-ok-print-exclude');
  });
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

type PrintSection = {
  title: string;
  subtitle?: string;
  html: string;
  omitSectionHeading?: boolean;
};

function buildMultiBlockPrintHtml(
  reportLabel: string,
  sections: PrintSection[],
  extraCss: string,
  options?: { documentHeading?: string },
): string {
  const documentHeading = options?.documentHeading ?? reportLabel;
  const generatedAt = new Date().toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const bodySections = sections
    .map((sec) => {
      const heading = sec.omitSectionHeading
        ? ''
        : `<h2>${escapeHtml(sec.title)}</h2>
      ${sec.subtitle ? `<p class="print-block-sub">${escapeHtml(sec.subtitle)}</p>` : ''}`;
      return `
    <section class="print-block${sec.omitSectionHeading ? ' print-block--no-heading' : ''}">
      ${heading}
      <div class="print-block-body">${sec.html}</div>
    </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(documentHeading)} · 인쇄</title>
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
      break-inside: auto;
      page-break-inside: auto;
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
    .print-block-body [data-ego-ok-print-block] + [data-ego-ok-print-block] {
      margin-top: 10px !important;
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
    [data-ego-ok-print-self-help-preface],
    [data-ego-ok-inner-mind-self-help-single] {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    [data-ego-ok-print-self-help-preface] .whitespace-nowrap,
    [data-ego-ok-inner-mind-self-help-single] .whitespace-nowrap {
      white-space: normal !important;
    }
    [data-ego-ok-print-self-help-preface] p,
    [data-ego-ok-inner-mind-self-help-single] p,
    [data-ego-ok-inner-mind-self-help-single] li {
      width: 100% !important;
      max-width: 100% !important;
    }
    [data-ego-ok-print-section-label] {
      color: #111827 !important;
      font-weight: 700 !important;
    }
    [data-ego-ok-print-section-label-sub] {
      width: auto !important;
      max-width: 100% !important;
      font-weight: 400 !important;
      text-transform: none !important;
      letter-spacing: normal !important;
    }
    [data-ego-ok-print-row-header],
    [data-ego-ok-print-row-header-below-section] {
      margin-bottom: 10px !important;
      padding-bottom: 8px !important;
      border-bottom: 1px solid #e5e7eb !important;
    }
    [data-ego-ok-print-self-help-summary-card] {
      margin-top: 8px !important;
      padding: 10px 12px !important;
      border: 1px solid #d1d5db !important;
      border-radius: 8px !important;
      background: #ffffff !important;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    ${extraCss}
  </style>
</head>
<body>
  <p class="meta">WizCoCo · ${escapeHtml(documentHeading)} · ${escapeHtml(generatedAt)}</p>
  <h1>${escapeHtml(documentHeading)}</h1>
  ${bodySections}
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
  const restores = input.blocks.flatMap((block) => [
    revealPrintAncestors(block.root),
    revealPrintSurfacesInSubtree(block.root),
  ]);
  try {
    void document.body.offsetHeight;
    const ordered = sortPrintBlocksByDocumentOrder(input.blocks);
    const bundlePrint = ordered.length > 1;
    const sections: PrintSection[] = [];
    for (let i = 0; i < ordered.length; i += 1) {
      const block = ordered[i]!;
      const next = ordered[i + 1];
      if (
        bundlePrint &&
        (shouldMergeInnerMindInsightsWithSelfHelp(block, next) ||
          shouldMergePolarityInsightsWithSelfHelp(block, next))
      ) {
        const insightsHtml = preparePrintableClone(block.root, { bundlePrint }).outerHTML;
        const selfHelpHtml = preparePrintableClone(next!.root, {
          bundlePrint,
          innerMindSelfHelpSummaryOnly: true,
        }).outerHTML;
        sections.push({
          title: block.title,
          subtitle: block.subtitle,
          html: `${insightsHtml}${selfHelpHtml}`,
        });
        i += 1;
        continue;
      }
      const clone = preparePrintableClone(block.root, {
        bundlePrint,
        innerMindSelfHelpSummaryOnly: innerMindSelfHelpSummaryOnlyForClone(block.root, bundlePrint),
      });
        sections.push({
          title: block.title,
          subtitle: block.subtitle,
          html: clone.outerHTML,
          omitSectionHeading: Boolean(block.omitSectionHeading),
        });
    }
    const documentHeading =
      !bundlePrint &&
      ordered.length === 1 &&
      ordered[0]!.documentHeadingSuffix
        ? `${input.reportLabel} — ${ordered[0]!.documentHeadingSuffix}`
        : input.reportLabel;
    const html = buildMultiBlockPrintHtml(input.reportLabel, sections, '', { documentHeading });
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
const INLINE_PROPS = [
  'display',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'z-index',
  'flex',
  'flex-direction',
  'flex-wrap',
  'flex-grow',
  'flex-shrink',
  'align-items',
  'justify-content',
  'gap',
  'grid-template-columns',
  'grid-template-rows',
  'grid-column',
  'grid-row',
  'width',
  'min-width',
  'max-width',
  'height',
  'min-height',
  'max-height',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-radius',
  'border-color',
  'border-width',
  'border-style',
  'box-shadow',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-decoration',
  'white-space',
  'word-break',
  'vertical-align',
  'opacity',
  'overflow',
  'overflow-x',
  'overflow-y',
  'transform',
  'transform-origin',
  'background',
  'background-color',
  'background-image',
  'color',
  'fill',
  'stroke',
  'stroke-width',
  'box-sizing',
  'flex-basis',
  'align-self',
  'justify-self',
  'column-gap',
  'row-gap',
  'writing-mode',
  'direction',
  'overflow-wrap',
  'word-wrap',
];

function isSvgGraphics(el: Element): boolean {
  const tag = el.tagName.toLowerCase();
  return (
    tag === 'svg' ||
    tag === 'path' ||
    tag === 'rect' ||
    tag === 'line' ||
    tag === 'circle' ||
    tag === 'g' ||
    tag === 'text' ||
    tag === 'defs' ||
    tag === 'clipPath'
  );
}

function isOmittedFromPrintClone(el: Element): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.hasAttribute('data-ego-ok-no-print')) return true;
  if (el.dataset.egoOkKeepInPrint === 'true') return false;
  if (el.tagName === 'BUTTON') return true;
  if (el.getAttribute('role') === 'button') return true;
  return false;
}

function printableSourceChildren(el: Element): Element[] {
  return Array.from(el.children).filter((c) => !isOmittedFromPrintClone(c));
}

/** 화면 DOM과 인쇄 클론(버튼 제거 후) 자식을 짝지어 computed 스타일을 인라인 */
export function inlineComputedStylesForPrint(source: Element, target: Element): void {
  if (source instanceof HTMLElement && target instanceof HTMLElement) {
    const computed = window.getComputedStyle(source);
    for (const prop of INLINE_PROPS) {
      const value = computed.getPropertyValue(prop);
      if (value) target.style.setProperty(prop, value);
    }
  } else if (source instanceof SVGElement && target instanceof SVGElement) {
    const computed = window.getComputedStyle(source);
    for (const prop of ['fill', 'stroke', 'stroke-width', 'opacity', 'color']) {
      const value = computed.getPropertyValue(prop);
      if (value) target.style.setProperty(prop, value);
    }
  }

  const sourceChildren = printableSourceChildren(source);
  const targetChildren = Array.from(target.children);
  const len = Math.min(sourceChildren.length, targetChildren.length);
  for (let i = 0; i < len; i += 1) {
    inlineComputedStylesForPrint(sourceChildren[i]!, targetChildren[i]!);
  }
}

function applyPrintColorAdjustExact(root: HTMLElement): void {
  root.style.setProperty('-webkit-print-color-adjust', 'exact');
  root.style.setProperty('print-color-adjust', 'exact');
  root.querySelectorAll('*').forEach((el) => {
    if (el instanceof HTMLElement || el instanceof SVGElement) {
      el.style.setProperty('-webkit-print-color-adjust', 'exact');
      el.style.setProperty('print-color-adjust', 'exact');
    }
  });
}

function stripPrintHeavyEffects(clone: HTMLElement): void {
  clone.querySelectorAll('*').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    el.style.setProperty('box-shadow', 'none', 'important');
    el.style.setProperty('text-shadow', 'none', 'important');
  });
}

function isInsideChartGraph(el: Element): boolean {
  return Boolean(el.closest('[data-ego-ok-inner-mind-chart-surface]') && !el.hasAttribute('data-ego-ok-inner-mind-chart-surface'));
}

function shouldKeepGraphFill(el: HTMLElement): boolean {
  if (el.hasAttribute('data-ego-ok-print-keep-color')) return true;
  if (!isInsideChartGraph(el)) return false;
  const bg = el.style.backgroundColor;
  return Boolean(bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'rgb(255, 255, 255)');
}

/** 흰 배경·검은 글씨 — 겉·속 차이 그래프(막대·라벨 색)만 유지 */
export function applyPrintWhiteBlackTheme(clone: HTMLElement): void {
  applyPrintColorAdjustExact(clone);
  clone.style.backgroundColor = '#ffffff';
  clone.style.color = '#000000';

  clone.querySelectorAll('*').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (isSvgGraphics(el)) return;
    if (shouldKeepGraphFill(el)) return;
    if (isInsideChartGraph(el)) return;

    if (el.hasAttribute('data-ego-ok-inner-mind-chart-surface')) {
      el.style.setProperty('background-color', '#ffffff', 'important');
      el.style.setProperty('opacity', '1', 'important');
      return;
    }

    el.style.setProperty('color', '#000000', 'important');
    const bg = el.style.backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
      el.style.setProperty('background-color', '#ffffff', 'important');
    }
    el.style.setProperty('box-shadow', 'none', 'important');
    el.style.setProperty('text-shadow', 'none', 'important');
  });

  clone.querySelectorAll('[data-ego-ok-inner-mind-chart-surface]').forEach((surface) => {
    if (!(surface instanceof HTMLElement)) return;
    surface.style.setProperty('background-color', '#ffffff', 'important');
    surface.style.setProperty('opacity', '1', 'important');
    surface.style.setProperty('border-color', '#d1d5db', 'important');
  });

  stripPrintHeavyEffects(clone);
  enhancePrintCardBorders(clone);
}

/** 인쇄용 흰 바탕에서도 화면과 같이 카드·칸 테두리가 보이도록 */
export function enhancePrintCardBorders(clone: HTMLElement): void {
  const borderTone = '#d1d5db';
  const chartShellTone = '#9ca3af';
  const dividerTone = '#e5e7eb';

  clone.querySelectorAll('.border, .ring-1, [class*="ring-inset"]').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (node.hasAttribute('data-ego-ok-print-keep-color')) return;

    const inChart = node.closest('[data-ego-ok-inner-mind-chart-surface]');
    if (inChart && node !== inChart && !node.hasAttribute('data-ego-ok-inner-mind-chart-surface')) {
      return;
    }

    const borderTop = parseFloat(node.style.borderTopWidth || '0');
    if (borderTop < 0.5 && (node.classList.contains('ring-1') || node.className.includes('ring-inset'))) {
      node.style.setProperty('border-width', '1px', 'important');
      node.style.setProperty('border-style', 'solid', 'important');
    }

    if (parseFloat(node.style.borderTopWidth || '0') >= 0.5 || node.classList.contains('border')) {
      const tone = node.hasAttribute('data-ego-ok-inner-mind-chart-surface') ? chartShellTone : borderTone;
      node.style.setProperty('border-color', tone, 'important');
    }
  });

  clone.querySelectorAll('[class*="border-t"]').forEach((node) => {
    if (node instanceof HTMLElement) {
      node.style.setProperty('border-top-color', dividerTone, 'important');
    }
  });

  clone.querySelectorAll('[class*="border-b"]').forEach((node) => {
    if (node instanceof HTMLElement) {
      node.style.setProperty('border-bottom-color', dividerTone, 'important');
    }
  });

  clone.querySelectorAll('[class*="border-l"]').forEach((node) => {
    if (node instanceof HTMLElement) {
      node.style.setProperty('border-left-color', dividerTone, 'important');
    }
  });
}

export function collectSameOriginStylesheetCss(): string {
  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        css += `${rule.cssText}\n`;
      }
    } catch {
      /* cross-origin stylesheet */
    }
  }
  return css;
}
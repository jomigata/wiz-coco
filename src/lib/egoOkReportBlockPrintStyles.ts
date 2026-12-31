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

function isUnderPreserveColors(el: Element, preserveRoots: Element[]): boolean {
  return preserveRoots.some((root) => root === el || root.contains(el));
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

/** 화면과 동일 색·레이아웃(인라인 computed) 유지 */
export function applyPrintScreenFidelityTheme(clone: HTMLElement): void {
  applyPrintColorAdjustExact(clone);
  stripPrintHeavyEffects(clone);
}

/** 흰 배경·검은 본문, 그래프 영역(data-ego-ok-print-preserve-colors)은 화면 색 유지 */
export function applyPrintWhiteBlackTheme(clone: HTMLElement): void {
  if (clone.hasAttribute('data-ego-ok-print-screen-fidelity')) {
    applyPrintScreenFidelityTheme(clone);
    return;
  }
  const preserveRoots = Array.from(clone.querySelectorAll('[data-ego-ok-print-preserve-colors]'));
  clone.style.backgroundColor = '#ffffff';
  clone.style.color = '#000000';

  clone.querySelectorAll('*').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (isSvgGraphics(el)) return;
    if (isUnderPreserveColors(el, preserveRoots)) return;

    el.style.setProperty('color', '#000000', 'important');
    const bg = el.style.backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
      el.style.setProperty('background-color', '#ffffff', 'important');
    }
    el.style.setProperty('box-shadow', 'none', 'important');
    el.style.setProperty('text-shadow', 'none', 'important');
  });

  for (const root of preserveRoots) {
    if (!(root instanceof HTMLElement)) continue;
    root.style.setProperty('background-color', '#ffffff', 'important');
    root.querySelectorAll('svg, svg *').forEach((node) => {
      if (node instanceof SVGElement) {
        node.style.setProperty('-webkit-print-color-adjust', 'exact');
        node.style.setProperty('print-color-adjust', 'exact');
      }
    });
  }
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
import { printHtmlViaIframe } from '@/lib/assessmentReportPrint';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function preparePrintableClone(root: HTMLElement): HTMLElement {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-ego-ok-no-print]').forEach((el) => el.remove());
  clone.querySelectorAll('button, [role="button"]').forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.dataset.egoOkKeepInPrint === 'true') return;
    el.remove();
  });
  clone.querySelectorAll('svg').forEach((svg) => {
    svg.setAttribute('aria-hidden', 'true');
  });
  return clone;
}

function buildReportBlockPrintHtml(title: string, subtitle: string | undefined, bodyHtml: string): string {
  const generatedAt = new Date().toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body { font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; color: #0f172a; font-size: 11pt; line-height: 1.55; margin: 0; }
    .meta { font-size: 9pt; color: #64748b; margin-bottom: 12px; }
    h1 { font-size: 16pt; margin: 0 0 6px; color: #0f172a; }
    .subtitle { font-size: 10pt; color: #475569; margin: 0 0 16px; }
    .content { page-break-inside: avoid; }
    .content * { max-width: 100% !important; }
    .content ul { padding-left: 1.25rem; }
    .content li { margin-bottom: 0.35rem; }
    .content p { margin: 0.4rem 0; }
    .content svg { max-width: 100%; height: auto; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <p class="meta">WizCoCo · 에고그램 OK 속마음 · ${escapeHtml(generatedAt)}</p>
  <h1>${escapeHtml(title)}</h1>
  ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
  <div class="content">${bodyHtml}</div>
</body>
</html>`;
}

/** 리포트 탭 — 선택 블록만 인쇄(PDF 저장은 브라우저 인쇄 대화상자) */
export function printEgoOkReportDomBlock(
  root: HTMLElement,
  options: { title: string; subtitle?: string },
  onAfterPrint?: () => void,
): void {
  if (typeof window === 'undefined') return;
  const clone = preparePrintableClone(root);
  const html = buildReportBlockPrintHtml(options.title, options.subtitle, clone.innerHTML);
  printHtmlViaIframe(html, onAfterPrint);
}
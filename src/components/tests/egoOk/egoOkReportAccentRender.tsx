'use client';

import type { ReactNode } from 'react';

/** 핵심어 주변 시각적 간격 + 약한 자간 */
export const EGO_OK_REPORT_ACCENT_SPAN_CLASS = 'mx-0.5 font-medium tracking-wide';

/** 문장당 강조할 최대 토큰 수 */
export const EGO_OK_REPORT_ACCENT_MAX_PER_SENTENCE = 2;

export function accentTokenPriority(token: string): number {
  if (/^(CP|NP|FC|AC|A)$/.test(token)) return 100;
  if (/\(긍정\)$/.test(token)) return 96;
  if (/\(부정\)$/.test(token)) return 95;
  if (/^\d+%$/.test(token)) return 94;
  if (/^\d+단계$/.test(token) || /^\d+~\d+단계$/.test(token)) return 90;
  if (token === '권장 구간' || token === '4~6단계') return 88;
  if (token === '권장' || token === '유지') return 82;
  if (token === '부족' || token === '매우 낮음' || token === '과잉') return 80;
  if (token === '강한 주의' || token === '고강도 주의' || token === '즉시 개입') return 78;
  if (token === '경미 주의' || token === '주의' || token.includes('주의')) return 76;
  if (token === '부정' || token === '긍정·부정') return 74;
  if (token.length >= 6) return 65;
  if (token.length >= 3) return 55;
  return 40;
}

function tokenCountsTowardCap(token: string): boolean {
  const t = token.trim();
  if (!t || t === '—' || t === '·') return false;
  if (token === ' — ' || token === ' · ') return false;
  return true;
}

/** 한국어·일반 문장 부호 기준 분할 (구분자 유지) */
export function splitReportSentences(text: string): string[] {
  if (!text) return [];
  const parts = text.split(/(?<=[。.!?…])\s*|(?<=\n)/);
  return parts.filter((p) => p.length > 0);
}

function renderSentencePartsWithCap(
  sentence: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  maxPerSentence: number,
  keyPrefix: string,
): ReactNode {
  const re = new RegExp(tokenRe.source, tokenRe.flags.includes('g') ? tokenRe.flags : `${tokenRe.flags}g`);
  const parts = sentence.split(re);
  const ranked: { index: number; priority: number }[] = [];

  parts.forEach((part, index) => {
    const color = tone(part);
    if (!color || !tokenCountsTowardCap(part)) return;
    ranked.push({ index, priority: accentTokenPriority(part) });
  });

  ranked.sort((a, b) => b.priority - a.priority);
  const highlight = new Set(ranked.slice(0, maxPerSentence).map((r) => r.index));

  return parts.map((part, index) => {
    if (!part) return null;
    const color = tone(part);
    const paint = color && highlight.has(index) && tokenCountsTowardCap(part);
    if (paint) {
      return (
        <span key={`${keyPrefix}-${index}`} className={EGO_OK_REPORT_ACCENT_SPAN_CLASS} style={{ color }}>
          {part}
        </span>
      );
    }
    if (color && (part === ' — ' || part === ' · ')) {
      return (
        <span key={`${keyPrefix}-${index}`} style={{ color }}>
          {part}
        </span>
      );
    }
    return <span key={`${keyPrefix}-${index}`}>{part}</span>;
  });
}

export function renderReportTextWithAccentCap(
  text: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  options?: { maxPerSentence?: number; keyPrefix?: string },
): ReactNode {
  const max = options?.maxPerSentence ?? EGO_OK_REPORT_ACCENT_MAX_PER_SENTENCE;
  const prefix = options?.keyPrefix ?? 'a';
  const sentences = splitReportSentences(text);
  if (sentences.length <= 1) {
    return <>{renderSentencePartsWithCap(text, tokenRe, tone, max, prefix)}</>;
  }
  return (
    <>
      {sentences.map((sentence, si) => (
        <span key={`${prefix}-sent-${si}`}>
          {renderSentencePartsWithCap(sentence, tokenRe, tone, max, `${prefix}-${si}`)}
        </span>
      ))}
    </>
  );
}
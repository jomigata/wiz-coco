'use client';

import type { ReactNode } from 'react';

/** 핵심어 주변 시각적 간격 + 약한 자간 */
export const EGO_OK_REPORT_ACCENT_SPAN_CLASS = 'mx-0.5 font-medium tracking-wide';

/** 문장당 강조 상한 (긴 문장) */
export const EGO_OK_REPORT_ACCENT_MAX_PER_SENTENCE = 3;

export function accentTokenPriority(token: string): number {
  if (/^(CP|NP|FC|AC|A)$/.test(token)) return 100;
  if (/\(긍정\)$/.test(token)) return 96;
  if (/\(부정\)$/.test(token)) return 95;
  if (/^\d+%$/.test(token)) return 94;
  if (token.startsWith('「') && token.endsWith('」')) return 93;
  if (/^\d+단계$/.test(token) || /^\d+~\d+단계$/.test(token)) return 90;
  if (/^(?:CP|NP|FC|AC|A) [가-힣·]{2,}/.test(token)) return 88;
  if (token === '권장 구간' || token === '4~6단계') return 88;
  if (token === '권장' || token === '유지') return 82;
  if (token === '부족' || token === '매우 낮음' || token === '과잉') return 80;
  if (token === '강한 주의' || token === '고강도 주의' || token === '즉시 개입') return 78;
  if (token === '경미 주의' || token === '주의' || token.includes('주의')) return 76;
  if (token === '부정' || token === '긍정·부정') return 74;
  if (token.length >= 8) return 70;
  if (token.length >= 6) return 65;
  if (token.length >= 3) return 55;
  return 40;
}

/** 문장 길이(공백 제외)에 따른 강조 개수: 짧음 1 · 보통 2 · 김 3 */
export function accentMaxForSentence(sentence: string): number {
  const compactLen = sentence.replace(/\s/g, '').length;
  if (compactLen >= 88) return 3;
  if (compactLen >= 42) return 2;
  return 1;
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

function partCharOffset(parts: string[], index: number): number {
  let pos = 0;
  for (let i = 0; i < index; i += 1) pos += parts[i]!.length;
  return pos;
}

/** 우선순위 상위 후보 중 문자 위치가 겹치지 않도록 간격을 두고 선택 */
function pickSpreadHighlightIndices(
  ranked: { index: number; priority: number }[],
  max: number,
  parts: string[],
): Set<number> {
  if (ranked.length === 0 || max <= 0) return new Set();
  const target = Math.min(max, ranked.length);
  const minGap = target >= 3 ? 14 : target >= 2 ? 10 : 0;
  const chosen: { index: number; offset: number }[] = [];

  for (const cand of ranked) {
    if (chosen.length >= target) break;
    const offset = partCharOffset(parts, cand.index);
    const tooClose =
      minGap > 0 && chosen.some((c) => Math.abs(c.offset - offset) < minGap);
    if (tooClose && chosen.length > 0) continue;
    chosen.push({ index: cand.index, offset });
  }

  if (chosen.length < target) {
    for (const cand of ranked) {
      if (chosen.length >= target) break;
      if (chosen.some((c) => c.index === cand.index)) continue;
      chosen.push({ index: cand.index, offset: partCharOffset(parts, cand.index) });
    }
  }

  return new Set(chosen.map((c) => c.index));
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
  const highlight = pickSpreadHighlightIndices(ranked, maxPerSentence, parts);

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
  options?: { maxPerSentence?: number | 'auto'; keyPrefix?: string },
): ReactNode {
  const prefix = options?.keyPrefix ?? 'a';
  const sentences = splitReportSentences(text);
  const resolveMax = (sentence: string) => {
    if (options?.maxPerSentence === 'auto' || options?.maxPerSentence === undefined) {
      return accentMaxForSentence(sentence);
    }
    return options.maxPerSentence;
  };

  if (sentences.length <= 1) {
    return <>{renderSentencePartsWithCap(text, tokenRe, tone, resolveMax(text), prefix)}</>;
  }
  return (
    <>
      {sentences.map((sentence, si) => (
        <span key={`${prefix}-sent-${si}`}>
          {renderSentencePartsWithCap(sentence, tokenRe, tone, resolveMax(sentence), `${prefix}-${si}`)}
        </span>
      ))}
    </>
  );
}
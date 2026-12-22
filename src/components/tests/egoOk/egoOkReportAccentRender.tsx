'use client';

import type { ReactNode } from 'react';

/** 핵심어 주변 시각적 간격 + 약한 자간 */
export const EGO_OK_REPORT_ACCENT_SPAN_CLASS = 'mx-0.5 font-medium tracking-wide';

/** 짧은 문장 기본 상한 (긴 문장은 3까지) */
export const EGO_OK_REPORT_ACCENT_MAX_PER_SENTENCE = 2;

export type AccentPositionBand = 'start' | 'middle' | 'end';

const STREAK_SAME_BAND_FORBID = 2;

export function accentTokenPriority(token: string): number {
  if (token.startsWith('「')) return 92;
  if (/^(CP|NP|FC|AC|A)$/.test(token)) return 100;
  if (token === 'AC 억압 · 독단' || token === '억압 · 독단') return 88;
  if (token === '구체적 요청') return 86;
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
  if (token === '과민' || token === '불평' || token === '스트레스 누적') return 70;
  if (token.length >= 6) return 65;
  if (token.length >= 3) return 55;
  return 40;
}

export function accentPositionBand(charOffset: number, sentenceLen: number): AccentPositionBand {
  if (sentenceLen <= 0) return 'middle';
  const r = charOffset / sentenceLen;
  if (r < 0.34) return 'start';
  if (r < 0.67) return 'middle';
  return 'end';
}

/** 본문 길이에 따른 문장당 강조 상한 (1~3) */
export function sentenceAccentBudget(sentence: string): number {
  const len = sentence.replace(/\s/g, '').length;
  if (len < 22) return 1;
  if (len < 50) return 2;
  if (len < 82) return 2;
  return 3;
}

function minGapBetweenHighlights(sentenceLen: number, budget: number): number {
  if (budget <= 1) return sentenceLen;
  if (budget === 2) return Math.max(14, Math.floor(sentenceLen * 0.26));
  return Math.max(12, Math.floor(sentenceLen * 0.18));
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
  const parts = text.split(/(?<=[。.!?…])\s+|(?<=\n)/);
  return parts.filter((p) => p.length > 0);
}

function spacingBeforeSentence(prev: string | undefined, current: string): string {
  if (!prev) return '';
  if (prev.endsWith('\n') || current.startsWith('\n')) return '';
  const prevTrim = prev.trimEnd();
  if (/[。.!?…]$/.test(prevTrim) && /^\S/.test(current)) return ' ';
  return '';
}

function partCharOffset(parts: string[], index: number): number {
  let n = 0;
  for (let i = 0; i < index; i++) n += parts[i]?.length ?? 0;
  return n;
}

type HighlightCandidate = {
  index: number;
  priority: number;
  band: AccentPositionBand;
  offset: number;
};

function scoreForStreak(
  band: AccentPositionBand,
  streakBand: AccentPositionBand | null,
  streakLen: number,
  basePriority: number,
): number {
  let score = basePriority;
  if (streakBand && streakLen >= STREAK_SAME_BAND_FORBID && band === streakBand) {
    score -= 10_000;
  } else if (streakBand && streakLen >= 1 && band === streakBand) {
    score -= 28;
  }
  return score;
}

function pickHighlightIndices(
  candidates: HighlightCandidate[],
  budget: number,
  sentenceLen: number,
  streakBand: AccentPositionBand | null,
  streakLen: number,
): { indices: Set<number>; primaryBand: AccentPositionBand | null } {
  const gap = minGapBetweenHighlights(sentenceLen, budget);
  const scored = candidates
    .map((c) => ({
      ...c,
      score: scoreForStreak(c.band, streakBand, streakLen, c.priority),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const picked: HighlightCandidate[] = [];
  for (const c of scored) {
    if (picked.length >= budget) break;
    if (c.score < -100) continue;
    const tooClose = picked.some((p) => Math.abs(p.offset - c.offset) < gap);
    if (tooClose) continue;
    picked.push(c);
  }

  if (picked.length === 0 && scored.length > 0) {
    const readableOrder = [...scored].sort((a, b) => a.index - b.index);
    const fallback =
      readableOrder.find((c) => streakBand === null || c.band !== streakBand || streakLen < STREAK_SAME_BAND_FORBID) ??
      readableOrder[0];
    if (fallback) picked.push(fallback);
  }

  picked.sort((a, b) => a.index - b.index);
  const primaryBand = picked[0]?.band ?? null;
  return { indices: new Set(picked.map((p) => p.index)), primaryBand };
}

export class ReportAccentStreakState {
  band: AccentPositionBand | null = null;
  len = 0;

  noteSentencePrimary(band: AccentPositionBand | null) {
    if (!band) return;
    if (band === this.band) this.len += 1;
    else {
      this.band = band;
      this.len = 1;
    }
  }
}

function renderSentencePartsWithCap(
  sentence: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  maxPerSentence: number | undefined,
  keyPrefix: string,
  streak: ReportAccentStreakState,
): ReactNode {
  const budget = maxPerSentence ?? sentenceAccentBudget(sentence);
  const re = new RegExp(tokenRe.source, tokenRe.flags.includes('g') ? tokenRe.flags : `${tokenRe.flags}g`);
  const parts = sentence.split(re);
  const sentenceLen = parts.reduce((sum, p) => sum + (p?.length ?? 0), 0);
  const candidates: HighlightCandidate[] = [];

  parts.forEach((part, index) => {
    if (part == null || part === '') return;
    const color = tone(part);
    if (!color || !tokenCountsTowardCap(part)) return;
    const offset = partCharOffset(parts, index);
    candidates.push({
      index,
      priority: accentTokenPriority(part),
      band: accentPositionBand(offset, sentenceLen),
      offset,
    });
  });

  const { indices: highlight, primaryBand } = pickHighlightIndices(
    candidates,
    budget,
    sentenceLen,
    streak.band,
    streak.len,
  );
  streak.noteSentencePrimary(primaryBand);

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

/** 장점·단점 쉬운 말 — 매칭되는 핵심어는 문장당 개수 제한 없이 색상 */
function renderSentencePartsPlainAccent(
  sentence: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  keyPrefix: string,
): ReactNode {
  const re = new RegExp(tokenRe.source, tokenRe.flags.includes('g') ? tokenRe.flags : `${tokenRe.flags}g`);
  const parts = sentence.split(re);
  return parts.map((part, index) => {
    if (part == null || part === '') return null;
    const color = tone(part);
    if (color && tokenCountsTowardCap(part)) {
      return (
        <span key={`${keyPrefix}-${index}`} className={EGO_OK_REPORT_ACCENT_SPAN_CLASS} style={{ color }}>
          {part}
        </span>
      );
    }
    return <span key={`${keyPrefix}-${index}`}>{part}</span>;
  });
}

export function renderReportTextWithPlainAccent(
  text: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  options?: { keyPrefix?: string },
): ReactNode {
  const prefix = options?.keyPrefix ?? 'pl';
  const sentences = splitReportSentences(text);
  if (sentences.length <= 1) {
    return <>{renderSentencePartsPlainAccent(text, tokenRe, tone, prefix)}</>;
  }
  return (
    <>
      {sentences.map((sentence, si) => (
        <span key={`${prefix}-sent-${si}`}>
          {spacingBeforeSentence(sentences[si - 1], sentence)}
          {renderSentencePartsPlainAccent(sentence, tokenRe, tone, `${prefix}-${si}`)}
        </span>
      ))}
    </>
  );
}

export function renderReportTextWithAccentCap(
  text: string,
  tokenRe: RegExp,
  tone: (token: string) => string | undefined,
  options?: { maxPerSentence?: number; keyPrefix?: string },
): ReactNode {
  const prefix = options?.keyPrefix ?? 'a';
  const sentences = splitReportSentences(text);
  const streak = new ReportAccentStreakState();

  if (sentences.length <= 1) {
    return (
      <>
        {renderSentencePartsWithCap(text, tokenRe, tone, options?.maxPerSentence, prefix, streak)}
      </>
    );
  }
  return (
    <>
      {sentences.map((sentence, si) => (
        <span key={`${prefix}-sent-${si}`}>
          {spacingBeforeSentence(sentences[si - 1], sentence)}
          {renderSentencePartsWithCap(
            sentence,
            tokenRe,
            tone,
            options?.maxPerSentence,
            `${prefix}-${si}`,
            streak,
          )}
        </span>
      ))}
    </>
  );
}
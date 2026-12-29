import type { EgoScaleId } from '@/lib/egoOkScoring';

const EGO_IDS: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function mentionsOtherEgo(scaleId: EgoScaleId, text: string): boolean {
  for (const id of EGO_IDS) {
    if (id === scaleId) continue;
    if (text.includes(`${id}↔`)) return true;
    if (text.includes(`${id} ·`)) return true;
    if (id === 'A') {
      if (/A\(어른\)/.test(text)) return true;
      if (/\bA\s*\(\d+단계\)/.test(text)) return true;
    } else if (new RegExp(`\\b${id}\\b`).test(text)) return true;
  }
  return false;
}

/** 자율치료 5자아 블록 — 「상담 관찰 · 설명」에 해당 자아 관련 문장만 */
export function filterCounselObservationForEgoScale(
  scaleId: EgoScaleId,
  summary: string,
  guidanceLines: string[],
): { summary: string; guidanceLines: string[] } {
  const summaryParts = summary
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const filteredSummary = summaryParts
    .filter((sentence) => !mentionsOtherEgo(scaleId, sentence))
    .join(' ')
    .trim();

  const filteredGuidance = guidanceLines.filter((line) => {
    if (line.startsWith(`${scaleId} ·`)) return !mentionsOtherEgo(scaleId, line);
    if (line.startsWith('• ')) return !mentionsOtherEgo(scaleId, line);
    return false;
  });

  return {
    summary: filteredSummary || summary,
    guidanceLines: filteredGuidance,
  };
}
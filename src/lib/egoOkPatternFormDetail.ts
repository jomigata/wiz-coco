/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 아래 — 형태 특징 1~3줄 (CP·NP·A·FC·AC 갈라)
 */
import { adjustPattern44TraitNarrativeForEgogram } from '@/lib/egoOkPattern44TraitEnergy';
import { pattern44FormTraitNarrativeLine } from '@/lib/egoOkPattern44Match';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_GARLAND: Record<EgoScaleId, string> = {
  CP: 'CP 책임·원칙',
  NP: 'NP 돌봄·배려',
  A: 'A 이성·판단',
  FC: 'FC 감정·표현',
  AC: 'AC 순응·협조',
};

export type PatternFocal = { id: EgoScaleId; kind: 'deficit' | 'excess' };

/** 44 뱅크 basicPattern 등에서 핵심 척도·결핍/과잉 추출 */
export function parsePatternFormFocal(basicPattern: string): PatternFocal | null {
  const compact = basicPattern.replace(/\s+/g, '');
  const m = compact.match(/^(CP|NP|A|FC|AC)(결핍|과잉)/);
  if (m) {
    return { id: m[1] as EgoScaleId, kind: m[2] === '결핍' ? 'deficit' : 'excess' };
  }
  const spaced = basicPattern.match(/^(CP|NP|A|FC|AC)\s+(결핍|과잉)/);
  if (spaced) {
    return { id: spaced[1] as EgoScaleId, kind: spaced[2] === '결핍' ? 'deficit' : 'excess' };
  }
  return null;
}

function fallbackGarlandLines(formName: string, basicPattern: string): string[] {
  const focal = parsePatternFormFocal(basicPattern);
  if (!focal) {
    return [`「${formName}」은 검사 그래프에서 두드러지는 자아가 먼저 드러나는 형입니다.`];
  }
  const g = SCALE_GARLAND[focal.id];
  if (focal.kind === 'deficit') {
    return [
      `「${formName}」은 ${g} 쪽이 다른 축보다 부족해 막히거나 위축되어 보이기 쉽습니다.`,
      `특징적으로 ${g} 쪽 표현·즐거움이 적고 닫힌 면이 읽힙니다.`,
    ].slice(0, 2);
  }
  return [
    `「${formName}」은 ${g} 쪽이 다른 축보다 과해 일상에서 먼저 튀어 보이기 쉽습니다.`,
    `특징적으로 ${g} 쪽 에너지가 세게 작동하는 면이 읽힙니다.`,
  ].slice(0, 2);
}

function buildTraitNarrativeLine(
  formName: string,
  basicPattern: string,
  egogram: readonly EgoOkScaleScore[],
): string[] {
  const canonical = pattern44FormTraitNarrativeLine(formName);
  if (canonical) {
    return [adjustPattern44TraitNarrativeForEgogram(canonical, formName, egogram)];
  }
  const fallback = fallbackGarlandLines(formName, basicPattern);
  if (fallback.length === 1) {
    return [adjustPattern44TraitNarrativeForEgogram(fallback[0]!, formName, egogram)];
  }
  return [`${fallback.join(' ').replace(/\s+/g, ' ').trim()}`];
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
};

/** 44형 한줄일 때 — 형태 특징 한 문단 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  return buildTraitNarrativeLine(formName, basicPattern.trim(), egogram);
}
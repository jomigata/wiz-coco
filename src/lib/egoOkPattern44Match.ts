/**
 * 44가지 형태명 — 243+ 9단계(1~9) → 척도별 A/B/C로 매칭
 * @see docs/internal-materials/ego-ok/patterns-44.json
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  rawScoreToPlus243Tier,
  type Plus243Letter,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import patterns44Source from '../../docs/internal-materials/ego-ok/patterns-44.json';

export type NineStageScaleProfile = {
  letters: Record<EgoScaleId, Plus243Letter>;
  stages: Record<EgoScaleId, Plus243Stage>;
};

const PATTERN44_LIST = patterns44Source.patterns as readonly {
  name: string;
  dominant: string;
  levels: Partial<Record<EgoScaleId, string>>;
}[];

const LETTER_ORDER: Record<Plus243Letter, number> = { C: 0, B: 1, A: 2 };

function idealStageForLetter(letter: Plus243Letter): Plus243Stage {
  if (letter === 'A') return 8;
  if (letter === 'B') return 5;
  return 2;
}

function letterDistance(a: Plus243Letter, b: Plus243Letter): number {
  return Math.abs(LETTER_ORDER[a] - LETTER_ORDER[b]);
}

export function buildNineStageScaleProfile(egogram: readonly EgoOkScaleScore[]): NineStageScaleProfile {
  const letters = {} as Record<EgoScaleId, Plus243Letter>;
  const stages = {} as Record<EgoScaleId, Plus243Stage>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    const tier = rawScoreToPlus243Tier(raw);
    letters[id] = tier.letter;
    stages[id] = tier.stage;
  }
  return { letters, stages };
}

/** 243 패턴 뱅크용 5글자 A/B/C (9단계 tier.letter) */
export function patternCodeFromNineStageLetters(egogram: readonly EgoOkScaleScore[]): string {
  const { letters } = buildNineStageScaleProfile(egogram);
  return EGO_SCALE_PATTERN_ORDER.map((id) => letters[id]).join('');
}

function isTopStage(id: EgoScaleId, stages: Record<EgoScaleId, Plus243Stage>): boolean {
  const stage = stages[id];
  return EGO_SCALE_PATTERN_ORDER.every((other) => other === id || stages[other] <= stage);
}

function scorePattern44Entry(
  pattern: (typeof PATTERN44_LIST)[number],
  profile: NineStageScaleProfile,
): number {
  let score = 0;
  const { letters, stages } = profile;

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const expected = pattern.levels[id]?.trim() ?? '';
    if (!expected) continue;

    if (expected === '>all') {
      score += isTopStage(id, stages) ? 12 : -4;
      continue;
    }

    if (expected === 'A' || expected === 'B' || expected === 'C') {
      const exp = expected as Plus243Letter;
      const actual = letters[id];
      if (actual === exp) score += 14;
      else if (letterDistance(actual, exp) === 1) score += 5;
      else score -= 8;
      const ideal = idealStageForLetter(exp);
      score -= Math.abs(stages[id] - ideal) * 0.65;
    }
  }

  const dom = pattern.dominant?.trim() ?? '';
  if (dom === 'ALL') {
    const vals = EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]);
    const spread = Math.max(...vals) - Math.min(...vals);
    score += spread <= 1 ? 8 : spread <= 2 ? 3 : -spread;
  } else if (dom) {
    for (const part of dom.split(/[,·]/)) {
      const id = part.trim() as EgoScaleId;
      if (!EGO_SCALE_PATTERN_ORDER.includes(id)) continue;
      if (isTopStage(id, stages)) score += 4;
      else score -= 2;
    }
  }

  return score;
}

/** 9단계 프로파일에 가장 잘 맞는 44형 이름 (동점이면 점수 동일 시 첫 항목) */
export function matchBestPattern44Name(egogram: readonly EgoOkScaleScore[]): string {
  const profile = buildNineStageScaleProfile(egogram);
  let bestName = '';
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const pattern of PATTERN44_LIST) {
    const s = scorePattern44Entry(pattern, profile);
    if (s > bestScore) {
      bestScore = s;
      bestName = pattern.name;
    }
  }
  return bestScore > 0 ? bestName : '';
}
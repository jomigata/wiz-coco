/**
 * 44가지 형태명 — 243+ 9단계(1~9) → 척도별 A/B/C로 매칭
 * @see docs/internal-materials/ego-ok/patterns-44.json
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  formatPlus243PatternLabel,
  rawScoreToPlus243Tier,
  type Plus243Letter,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import patterns44Source from '../../docs/internal-materials/ego-ok/patterns-44.json';

export type NineStageScaleProfile = {
  letters: Record<EgoScaleId, Plus243Letter>;
  stages: Record<EgoScaleId, Plus243Stage>;
  /** UI와 동일 — 예: B+, B, C− */
  labels: Record<EgoScaleId, string>;
};

export type Pattern44MatchResult = {
  name: string;
  score: number;
  /** 종합 해석에 쓸 때 최소 신뢰도 */
  confident: boolean;
};

/** 44형 이름을 붙이기 위한 최소 점수 (올B 등 오매칭 방지) */
const PATTERN44_MIN_CONFIDENT_SCORE = 52;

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
  const labels = {} as Record<EgoScaleId, string>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    const tier = rawScoreToPlus243Tier(raw);
    letters[id] = tier.letter;
    stages[id] = tier.stage;
    labels[id] = formatPlus243PatternLabel(tier);
  }
  return { letters, stages, labels };
}

/** CP→AC 순 243+ 라벨 — 예: B+·B+·B·C+·B */
export function formatEgogramPlus243LabelChain(egogram: readonly EgoOkScaleScore[]): string {
  const { labels } = buildNineStageScaleProfile(egogram);
  return EGO_SCALE_PATTERN_ORDER.map((id) => labels[id]).join('·');
}

/** 44형 이름 대신 쓸 9단계 프로파일 문구 */
export function fallbackPatternProfileDescriptor(egogram: readonly EgoOkScaleScore[]): string {
  return `${formatEgogramPlus243LabelChain(egogram)}에 해당`;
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

/** 올A/올B/올C·중용형 등 5척도 동일 밴드 — C+ 한 척도만 있어도 올B 아님 */
function uniformBandRequired(pattern: (typeof PATTERN44_LIST)[number]): Plus243Letter | null {
  const dom = pattern.dominant?.trim();
  if (dom !== 'ALL') return null;
  const letters = EGO_SCALE_PATTERN_ORDER.map((id) => pattern.levels[id]?.trim()).filter(Boolean);
  if (letters.length !== 5) return null;
  const first = letters[0];
  if (first !== 'A' && first !== 'B' && first !== 'C') return null;
  if (!letters.every((l) => l === first)) return null;
  return first as Plus243Letter;
}

function failsUniformBand(
  pattern: (typeof PATTERN44_LIST)[number],
  profile: NineStageScaleProfile,
): boolean {
  const required = uniformBandRequired(pattern);
  if (!required) return false;
  return EGO_SCALE_PATTERN_ORDER.some((id) => profile.letters[id] !== required);
}

function scorePattern44Entry(
  pattern: (typeof PATTERN44_LIST)[number],
  profile: NineStageScaleProfile,
): number {
  if (failsUniformBand(pattern, profile)) return Number.NEGATIVE_INFINITY;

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
      if (actual === exp) {
        score += 16;
        const ideal = idealStageForLetter(exp);
        score -= Math.abs(stages[id] - ideal) * 0.45;
      } else if (letterDistance(actual, exp) === 1) {
        score += 2;
        score -= 6;
      } else {
        score -= 22;
      }
    }
  }

  const dom = pattern.dominant?.trim() ?? '';
  if (dom === 'ALL') {
    const vals = EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]);
    const spread = Math.max(...vals) - Math.min(...vals);
    const letterSpread =
      Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]])) -
      Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]]));
    score += spread <= 1 && letterSpread === 0 ? 10 : spread <= 2 && letterSpread <= 1 ? 2 : -spread * 2;
    if (letterSpread > 0) score -= 15 * letterSpread;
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

export function matchBestPattern44(egogram: readonly EgoOkScaleScore[]): Pattern44MatchResult {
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
  const confident = bestScore >= PATTERN44_MIN_CONFIDENT_SCORE;
  return {
    name: bestScore > 0 && confident ? bestName : '',
    score: bestScore,
    confident,
  };
}

/** @deprecated matchBestPattern44 사용 */
export function matchBestPattern44Name(egogram: readonly EgoOkScaleScore[]): string {
  return matchBestPattern44(egogram).name;
}

/** 리포트 basicPattern: 44형(신뢰 시) → 243 뱅크 → 9단계 라벨 체인 */
export function resolveReportBasicPatternName(
  egogram: readonly EgoOkScaleScore[],
  bankBasicPattern: string,
): string {
  const matched = matchBestPattern44(egogram);
  if (matched.name) return matched.name;
  const bank = bankBasicPattern.trim();
  if (bank) return bank;
  return fallbackPatternProfileDescriptor(egogram);
}
/**
 * 44형 「… 형태의 사람」 한줄 아래 — 점수·코드·% 없이 세부 뉘앙스
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243StageBand,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { buildPatternFormTypeOpening } from '@/lib/egoOkPatternStyleLead';
import {
  pickSalientStyleTraits,
  scorePatternStyleTraits,
} from '@/lib/egoOkPatternStyleRules';
import type { EgoOkScaleScore, EgoScaleId, LifePositionKind } from '@/lib/egoOkScoring';

const SCALE_ROLE_KO: Record<EgoScaleId, string> = {
  CP: '책임·원칙',
  NP: '돌봄·배려',
  A: '이성·판단',
  FC: '감정·표현',
  AC: '순응·협조',
};

function stageRecord(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, Plus243Stage> {
  return Object.fromEntries(
    EGO_SCALE_PATTERN_ORDER.map((id) => {
      const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
      return [id, rawScoreToPlus243Tier(raw).stage];
    }),
  ) as Record<EgoScaleId, Plus243Stage>;
}

function bandWord(stage: Plus243Stage): '결핍' | '안정' | '과잉' {
  const band = plus243StageBand(stage);
  if (band === 'deficit') return '결핍';
  if (band === 'excess') return '과잉';
  return '안정';
}

function lifePositionNuance(kind: LifePositionKind): string {
  switch (kind) {
    case '자타긍정':
      return '타인·자기 모두에 긍정적 태도가 비교적 잘 잡혀 있음';
    case '자타부정':
      return '타인·자기 모두에 부정·회피 경향이 섞이기 쉬움';
    case '타인긍정':
      return '타인은 믿고 자기는 낮추는 태도가 강함';
    case '자기긍정':
      return '자기는 세우고 타인은 경계하는 태도가 강함';
    default:
      return '';
  }
}

function joinWords(words: string[]): string {
  return words.filter(Boolean).join('·');
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  lifePositionKind?: LifePositionKind;
};

/** 44형 형태명 한줄이 잡힐 때만 세부 bullet (최대 5줄) */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  lifePositionKind,
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const stages = stageRecord(egogram);
  const stageVals = EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]);
  const maxStage = Math.max(...stageVals);
  const minStage = Math.min(...stageVals);
  const lines: string[] = [];

  if (maxStage > minStage) {
    const peaks = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === maxStage);
    const weaks = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === minStage);
    if (peaks.length > 0 && peaks.length < 5) {
      const roles = joinWords(peaks.map((id) => SCALE_ROLE_KO[id]));
      const bw = bandWord(maxStage);
      if (bw === '과잉') lines.push(`주력: ${roles} 쪽 에너지가 과한 편`);
      else if (bw === '안정') lines.push(`주력: ${roles} 쪽이 앞서는 편`);
      else lines.push(`주력: ${roles} 쪽이 상대적으로 높음`);
    }
    if (weaks.length > 0 && weaks.length < 5) {
      const roles = joinWords(weaks.map((id) => SCALE_ROLE_KO[id]));
      const bw = bandWord(minStage);
      if (bw === '결핍') lines.push(`낮은 쪽: ${roles}이 부족하거나 막힌 편`);
      else if (bw === '과잉') lines.push(`낮은 쪽: ${roles}이 상대적으로 낮지만 여전히 과한 편`);
      else lines.push(`낮은 쪽: ${roles}이 상대적으로 낮음`);
    }
  }

  const scored = scorePatternStyleTraits(egogram);
  const salient = pickSalientStyleTraits(scored, 6);
  const strengths = salient.filter((t) => t.polarity === 'recommend').map((t) => t.word);
  const cautions = salient.filter((t) => t.polarity !== 'recommend').map((t) => t.word);

  if (strengths.length) {
    lines.push(`강점: ${joinWords(strengths.slice(0, 2))}을 쓰기 쉬움`);
  }
  if (cautions.length) {
    lines.push(`주의: ${joinWords(cautions.slice(0, 3))}에 치우치기 쉬움`);
  }

  const polarized = egogram.filter((s) => s.negativePercent >= 41);
  if (polarized.length) {
    const roles = joinWords(polarized.slice(0, 2).map((s) => `${SCALE_ROLE_KO[s.id]} 경직`));
    lines.push(`성향: ${roles} 쪽 부정 진술이 두드러짐`);
  }

  if (lifePositionKind) {
    const nuance = lifePositionNuance(lifePositionKind);
    if (nuance) lines.push(`태도: ${nuance}`);
  }

  return lines.slice(0, 5);
}
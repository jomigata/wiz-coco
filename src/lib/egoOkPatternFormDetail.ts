/**
 * 44형 「… 형태의 사람」 한줄 아래 — 점수·코드·% 없이 세부 뉘앙스 (1~3문장)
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
      return '타인과 자기 모두에 긍정적으로 서기 쉬운 태도가 잡혀 있습니다';
    case '자타부정':
      return '타인·자기 모두에 부정이나 회피가 섞이기 쉽습니다';
    case '타인긍정':
      return '타인은 믿되 자기를 낮추는 태도가 강합니다';
    case '자기긍정':
      return '자기는 세우되 타인을 경계하는 태도가 강합니다';
    default:
      return '';
  }
}

function joinWords(words: string[]): string {
  return words.filter(Boolean).join('·');
}

function peakPhrase(peaks: EgoScaleId[], maxStage: Plus243Stage): string {
  const roles = joinWords(peaks.map((id) => SCALE_ROLE_KO[id]));
  const bw = bandWord(maxStage);
  if (bw === '과잉') return `${roles} 쪽 에너지가 과한 편`;
  if (bw === '안정') return `${roles} 쪽이 앞서는 편`;
  return `${roles} 쪽이 상대적으로 높은 편`;
}

function weakPhrase(weaks: EgoScaleId[], minStage: Plus243Stage): string {
  const roles = joinWords(weaks.map((id) => SCALE_ROLE_KO[id]));
  const bw = bandWord(minStage);
  if (bw === '결핍') return `${roles}은 부족하거나 막힌 편`;
  if (bw === '과잉') return `${roles}은 상대적으로 낮지만 여전히 과한 편`;
  return `${roles}은 상대적으로 낮은 편`;
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  lifePositionKind?: LifePositionKind;
};

/** 44형 형태명 한줄이 잡힐 때만 세부 문장 (1~3문장) */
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
  const sentences: string[] = [];

  if (maxStage > minStage) {
    const peaks = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === maxStage);
    const weaks = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === minStage);
    const peak =
      peaks.length > 0 && peaks.length < 5 ? peakPhrase(peaks, maxStage) : '';
    const weak =
      weaks.length > 0 && weaks.length < 5 ? weakPhrase(weaks, minStage) : '';
    if (peak && weak) {
      sentences.push(`${peak}이고, ${weak}입니다.`);
    } else if (peak) {
      sentences.push(`${peak}입니다.`);
    } else if (weak) {
      sentences.push(`${weak}입니다.`);
    }
  }

  const scored = scorePatternStyleTraits(egogram);
  const salient = pickSalientStyleTraits(scored, 6);
  const strengths = salient.filter((t) => t.polarity === 'recommend').map((t) => t.word);
  const cautions = salient.filter((t) => t.polarity !== 'recommend').map((t) => t.word);

  if (strengths.length && cautions.length) {
    sentences.push(
      `${joinWords(strengths.slice(0, 2))}을 쓰기 쉬우나, ${joinWords(cautions.slice(0, 2))}에 치우치기 쉽습니다.`,
    );
  } else if (strengths.length) {
    sentences.push(`${joinWords(strengths.slice(0, 2))}을 쓰기 쉬운 편입니다.`);
  } else if (cautions.length) {
    sentences.push(`${joinWords(cautions.slice(0, 3))}에 치우치기 쉬운 편입니다.`);
  }

  const polarized = egogram.filter((s) => s.negativePercent >= 41);
  const rigidRoles = joinWords(polarized.slice(0, 2).map((s) => `${SCALE_ROLE_KO[s.id]} 경직`));
  const attitude = lifePositionKind ? lifePositionNuance(lifePositionKind) : '';

  if (rigidRoles && attitude) {
    sentences.push(`${rigidRoles} 쪽 부정 진술이 두드러지며, ${attitude}.`);
  } else if (rigidRoles) {
    sentences.push(`${rigidRoles} 쪽 부정 진술이 두드러집니다.`);
  } else if (attitude) {
    sentences.push(`${attitude}.`);
  }

  return sentences.slice(0, 3);
}
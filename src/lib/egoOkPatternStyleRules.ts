/**
 * 패턴 한줄 요약 — 243+ 1~9단계·다섯 자아 상관 규칙
 * @see docs/internal-materials/ego-ok/pattern-style-rules-ko.md
 */
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243StageBand,
  rawScoreToPlus243Tier,
  type Plus243Stage,
  type Plus243StageBand,
} from '@/lib/egogram243Plus';
import { buildEgogramPairInfluence } from '@/lib/egoOkCbaInteraction';
import { isDeficitStage, isExcessStage, isUrgentRaiseStage } from '@/lib/egogramManualNineStage';

export type StyleTraitPolarity = 'recommend' | 'caution' | 'tension';

export type PatternStyleTraitHit = {
  word: string;
  sources: string[];
  /** 상담 노출 우선순위 (높을수록 한줄 후보 상위) */
  weight: number;
  polarity: StyleTraitPolarity;
};

export type StyleTraitRuleEntry = {
  word: string;
  polarity: StyleTraitPolarity;
  note: string;
};

type TraitScoreMap = Map<string, PatternStyleTraitHit>;

/** 단일 자아 × 구간(1~3 / 4~6 / 7~9) 카탈로그 */
export const SINGLE_EGO_STYLE_TRAITS: Record<
  EgoScaleId,
  Record<Plus243StageBand, readonly StyleTraitRuleEntry[]>
> = {
  CP: {
    deficit: [
      { word: '느슨', polarity: 'caution', note: '규율·책임 에너지 부족' },
      { word: '방임', polarity: 'caution', note: '규칙 감각이 약해 보이기 쉬움' },
    ],
    normal: [
      { word: '책임', polarity: 'recommend', note: '권장 구간의 규범·원칙' },
      { word: '성실', polarity: 'recommend', note: '해야 할 일을 지키는 CP' },
    ],
    excess: [
      { word: '까칠', polarity: 'caution', note: '비판·통제 과다' },
      { word: '엄격', polarity: 'caution', note: '규율이 앞섬' },
      { word: '잔소리', polarity: 'caution', note: 'CP 과잉 전형' },
      { word: '비판', polarity: 'caution', note: '날카로운 부모 자아' },
    ],
  },
  NP: {
    deficit: [
      { word: '냉담', polarity: 'caution', note: '돌봄·공감 부족' },
      { word: '거리', polarity: 'caution', note: '정서적 거리두기' },
    ],
    normal: [
      { word: '따뜻', polarity: 'recommend', note: '권장 구간의 배려' },
      { word: '다정', polarity: 'recommend', note: '호인·돌봄' },
      { word: '배려', polarity: 'recommend', note: 'NP 안정 사용' },
    ],
    excess: [
      { word: '간섭', polarity: 'caution', note: '과한 돌봄' },
      { word: '걱정', polarity: 'caution', note: '염려가 앞섬' },
      { word: '헌신', polarity: 'caution', note: '희생·과보호 쪽' },
    ],
  },
  A: {
    deficit: [
      { word: '산만', polarity: 'caution', note: '판단·현실 정리 약함' },
      { word: '우유부단', polarity: 'caution', note: 'A 저활성 시 결정 지연' },
    ],
    normal: [
      { word: '이성', polarity: 'recommend', note: '권장 구간의 성인 자아' },
      { word: '판단', polarity: 'recommend', note: '계획·분석 안정' },
      { word: '차분', polarity: 'recommend', note: '조율 가능한 A' },
    ],
    excess: [
      { word: '냉정', polarity: 'caution', note: '머리만 앞섬' },
      { word: '계산적', polarity: 'caution', note: '감정보다 판단 과다' },
      { word: '판단적', polarity: 'caution', note: 'A 과잉' },
    ],
  },
  FC: {
    deficit: [
      { word: '위축', polarity: 'caution', note: '표현·자유 부족' },
      { word: '닫힘', polarity: 'caution', note: '즐거움·개방 낮음' },
    ],
    normal: [
      { word: '유쾌', polarity: 'recommend', note: '권장 구간의 자유 아이' },
      { word: '자유', polarity: 'recommend', note: '표현·자발성' },
      { word: '표현', polarity: 'recommend', note: 'FC 안정' },
    ],
    excess: [
      { word: '즉흥', polarity: 'caution', note: '충동·계획 약함' },
      { word: '충동', polarity: 'caution', note: 'FC 과잉' },
      { word: '반항', polarity: 'caution', note: '규범과 부딪힘' },
    ],
  },
  AC: {
    deficit: [
      { word: '고집', polarity: 'caution', note: '순응·협조 부족' },
      { word: '독단', polarity: 'caution', note: '맞춤 어려움' },
    ],
    normal: [
      { word: '협조', polarity: 'recommend', note: '권장 구간의 순응' },
      { word: '맞춤', polarity: 'recommend', note: '관계 조율' },
      { word: '겸손', polarity: 'recommend', note: 'AC 안정' },
    ],
    excess: [
      { word: '자기비하', polarity: 'caution', note: 'AC 과잉' },
      { word: '순응', polarity: 'caution', note: '과한 맞춤' },
      { word: '위축', polarity: 'caution', note: '스스로 낮춤' },
    ],
  },
};

/** 쌍 이름 → 상충(tension) / 연합(synergy) 단어 규칙 — 조건은 applyPairStyleTraits 참고 */
export const PAIR_STYLE_TRAIT_CATALOG: readonly {
  pair: readonly [EgoScaleId, EgoScaleId];
  kind: 'tension' | 'synergy';
  words: readonly StyleTraitRuleEntry[];
  note: string;
}[] = [
  {
    pair: ['CP', 'NP'],
    kind: 'tension',
    words: [
      { word: '우유부단', polarity: 'tension', note: '규범(CP)과 돌봄(NP)이 동시에 강할 때' },
      { word: '내적갈등', polarity: 'tension', note: '비판과 배려가 동시에 높음' },
      { word: '양가', polarity: 'tension', note: 'CP·NP 단계 차·과잉 조합' },
    ],
    note: '부모 자아 쌍 — 잔소리 vs 호인 축',
  },
  {
    pair: ['FC', 'AC'],
    kind: 'tension',
    words: [
      { word: '양면', polarity: 'tension', note: '자유(FC)와 순응(AC)이 동시에 높음' },
      { word: '갈등', polarity: 'tension', note: '하고 싶음 vs 맞춤' },
      { word: '충돌', polarity: 'tension', note: 'FC·AC 둘 다 과잉' },
    ],
    note: '아이 자아 쌍',
  },
  {
    pair: ['A', 'FC'],
    kind: 'tension',
    words: [
      { word: '이성과충동', polarity: 'tension', note: 'A 과잉·FC 과잉' },
      { word: '억제', polarity: 'tension', note: 'A 높고 FC 낮음' },
    ],
    note: '성인–자유 아이',
  },
  {
    pair: ['A', 'FC'],
    kind: 'synergy',
    words: [
      { word: '균형잡힌표현', polarity: 'recommend', note: 'A·FC 모두 권장' },
      { word: '현실적유쾌', polarity: 'recommend', note: '판단+즐거움 권장' },
    ],
    note: 'A·FC 권장 구간 시너지',
  },
  {
    pair: ['CP', 'AC'],
    kind: 'tension',
    words: [
      { word: '억압', polarity: 'tension', note: 'CP 과잉·AC 과잉' },
      { word: '죄책', polarity: 'tension', note: '규범+순응 과다' },
    ],
    note: '통제–순응',
  },
  {
    pair: ['NP', 'AC'],
    kind: 'synergy',
    words: [
      { word: '헌신적순응', polarity: 'recommend', note: 'NP·AC 권장, 돌봄+맞춤' },
    ],
    note: '돌봄–순응 시너지',
  },
  {
    pair: ['CP', 'FC'],
    kind: 'tension',
    words: [
      { word: '통제와반항', polarity: 'tension', note: 'CP 과잉·FC 과잉' },
    ],
    note: '규범–자유',
  },
  {
    pair: ['A', 'CP'],
    kind: 'synergy',
    words: [{ word: '원칙적판단', polarity: 'recommend', note: 'A·CP 권장' }],
    note: '성인–비판 부모 권장',
  },
  {
    pair: ['A', 'NP'],
    kind: 'synergy',
    words: [{ word: '따뜻한판단', polarity: 'recommend', note: 'A·NP 권장' }],
    note: '성인–양육 부모 권장',
  },
];

const UNDIRECTED_PAIRS: Array<[EgoScaleId, EgoScaleId]> = [
  ['CP', 'NP'],
  ['FC', 'AC'],
  ['A', 'FC'],
  ['A', 'CP'],
  ['A', 'NP'],
  ['A', 'AC'],
  ['CP', 'FC'],
  ['CP', 'AC'],
  ['NP', 'FC'],
  ['NP', 'AC'],
];

function stageMap(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, Plus243Stage> {
  return Object.fromEntries(
    EGO_SCALE_PATTERN_ORDER.map((id) => {
      const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
      return [id, rawScoreToPlus243Tier(raw).stage];
    }),
  ) as Record<EgoScaleId, Plus243Stage>;
}

function bumpTrait(
  map: TraitScoreMap,
  word: string,
  source: string,
  weight: number,
  polarity: StyleTraitPolarity,
): void {
  if (weight <= 0) return;
  const hit = map.get(word);
  if (hit) {
    hit.weight += weight;
    if (!hit.sources.includes(source)) hit.sources.push(source);
    if (polarity === 'tension' || (polarity === 'caution' && hit.polarity === 'recommend')) {
      hit.polarity = polarity;
    }
  } else {
    map.set(word, { word, sources: [source], weight, polarity });
  }
}

function deviationWeight(stage: Plus243Stage): number {
  const mid = 5;
  return Math.abs(stage - mid);
}

function applySingleEgoTraits(map: TraitScoreMap, stages: Record<EgoScaleId, Plus243Stage>): void {
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const stage = stages[id];
    const band = plus243StageBand(stage);
    const dev = deviationWeight(stage);
    const src =
      band === 'normal'
        ? `${id} ${stage}단계·권장`
        : band === 'excess'
          ? `${id} ${stage}단계·과잉`
          : `${id} ${stage}단계·결핍`;
    for (const entry of SINGLE_EGO_STYLE_TRAITS[id][band]) {
      const base = band === 'normal' ? 3 : 4;
      const w = base + dev + (band === 'normal' ? 0 : 1);
      bumpTrait(map, entry.word, src, w, entry.polarity);
    }
  }
}

function pairBand(stage: Plus243Stage): 'low' | 'ok' | 'high' {
  if (isDeficitStage(stage)) return 'low';
  if (isExcessStage(stage)) return 'high';
  return 'ok';
}

function applyPairStyleTraits(map: TraitScoreMap, stages: Record<EgoScaleId, Plus243Stage>): void {
  for (const [leftId, rightId] of UNDIRECTED_PAIRS) {
    const ls = stages[leftId];
    const rs = stages[rightId];
    const gap = Math.abs(ls - rs);
    const lb = pairBand(ls);
    const rb = pairBand(rs);
    const src = `${leftId}·${rightId}`;
    const infl = buildEgogramPairInfluence(leftId, ls, rightId, rs);
    const attentionBonus = infl.attention ? 4 : 0;
    const gapBonus = Math.min(gap, 4);

    const bumpPairWords = (
      words: readonly StyleTraitRuleEntry[],
      base: number,
      polarity: StyleTraitPolarity,
      reason: string,
    ) => {
      for (const entry of words) {
        bumpTrait(map, entry.word, `${src} ${reason}`, base + gapBonus + attentionBonus, polarity);
      }
    };

    if (leftId === 'CP' && rightId === 'NP') {
      if (lb === 'high' && rb === 'high') {
        bumpPairWords(
          [
            { word: '우유부단', polarity: 'tension', note: '' },
            { word: '잔소리', polarity: 'caution', note: '' },
          ],
          6,
          'tension',
          '상충·과잉',
        );
      } else if (lb === 'high' && rb === 'low') {
        bumpPairWords([{ word: '압박', polarity: 'tension', note: '' }], 5, 'tension', 'CP→NP');
      } else if (lb === 'low' && rb === 'high') {
        bumpPairWords([{ word: '간섭', polarity: 'caution', note: '' }], 5, 'caution', 'NP→CP');
      } else if (lb === 'ok' && rb === 'ok' && gap <= 1) {
        bumpPairWords(
          [
            { word: '조화', polarity: 'recommend', note: '' },
            { word: '균형', polarity: 'recommend', note: '' },
          ],
          4,
          'recommend',
          '권장',
        );
      } else if (lb !== rb) {
        bumpPairWords([{ word: '양가', polarity: 'tension', note: '' }], 4, 'tension', '단계차');
      }
    }

    if (leftId === 'FC' && rightId === 'AC') {
      if (lb === 'high' && rb === 'high') {
        bumpPairWords(
          [
            { word: '양면', polarity: 'tension', note: '' },
            { word: '갈등', polarity: 'tension', note: '' },
          ],
          5,
          'tension',
          '상충·과잉',
        );
      } else if ((lb === 'high' && rb === 'low') || (lb === 'low' && rb === 'high')) {
        bumpPairWords([{ word: '억압', polarity: 'tension', note: '' }], 5, 'tension', '한쪽과잉');
      } else if (lb === 'ok' && rb === 'ok') {
        bumpPairWords([{ word: '유연', polarity: 'recommend', note: '' }], 3, 'recommend', '권장');
      }
    }

    if (leftId === 'A' && rightId === 'FC') {
      if (lb === 'high' && rb === 'high') {
        bumpPairWords([{ word: '충동적판단', polarity: 'tension', note: '' }], 5, 'tension', 'A·FC 과잉');
      } else if (lb === 'high' && rb === 'low') {
        bumpPairWords([{ word: '억제', polarity: 'tension', note: '' }], 5, 'tension', 'A↑ FC↓');
      } else if (lb === 'low' && rb === 'high') {
        bumpPairWords([{ word: '즉흥', polarity: 'caution', note: '' }], 5, 'caution', 'FC↑ A↓');
      } else if (lb === 'ok' && rb === 'ok' && gap <= 1) {
        bumpPairWords([{ word: '현실적유쾌', polarity: 'recommend', note: '' }], 4, 'recommend', '권장');
      }
    }

    if (leftId === 'CP' && rightId === 'AC') {
      if (lb === 'high' && rb === 'high') {
        bumpPairWords([{ word: '억압', polarity: 'tension', note: '' }], 6, 'tension', 'CP·AC 과잉');
        bumpPairWords([{ word: '염세', polarity: 'caution', note: '' }], 4, 'caution', '억누름');
      }
    }

    if (leftId === 'CP' && rightId === 'FC') {
      if (lb === 'high' && rb === 'high') {
        bumpPairWords([{ word: '통제와반항', polarity: 'tension', note: '' }], 5, 'tension', 'CP·FC 과잉');
      }
    }

    if (leftId === 'A' && rightId === 'CP') {
      if (lb === 'ok' && rb === 'ok') {
        bumpPairWords([{ word: '원칙적판단', polarity: 'recommend', note: '' }], 3, 'recommend', '권장');
      }
    }

    if (leftId === 'A' && rightId === 'NP') {
      if (lb === 'ok' && rb === 'ok') {
        bumpPairWords([{ word: '따뜻한판단', polarity: 'recommend', note: '' }], 3, 'recommend', '권장');
      }
    }

    if (lb === 'low' && rb === 'low') {
      bumpPairWords([{ word: '동반위축', polarity: 'caution', note: '' }], 5, 'caution', '둘다결핍');
    }
  }
}

function applyProfileTraits(map: TraitScoreMap, stages: Record<EgoScaleId, Plus243Stage>): void {
  const list = EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]);
  const allUrgent = list.every(isUrgentRaiseStage);
  const allDeficit = list.every(isDeficitStage);
  const allExcess = list.every(isExcessStage);
  const allOk = list.every((s) => plus243StageBand(s) === 'normal');

  if (allUrgent || allDeficit) {
    bumpTrait(map, '무기력', '전체 결핍', 8, 'caution');
    bumpTrait(map, '위축', '전체 결핍', 7, 'caution');
  } else if (allExcess) {
    bumpTrait(map, '과부하', '전체 과잉', 8, 'caution');
    bumpTrait(map, '압박', '전체 과잉', 6, 'caution');
  } else if (allOk) {
    bumpTrait(map, '안정', '전체 권장', 5, 'recommend');
    bumpTrait(map, '균형', '전체 권장', 4, 'recommend');
  }
}

/** 주의·상충을 권장 단어보다 우선 노출할지 */
function sortTraitHits(a: PatternStyleTraitHit, b: PatternStyleTraitHit): number {
  const rank = (p: StyleTraitPolarity) => (p === 'tension' ? 3 : p === 'caution' ? 2 : 1);
  const pr = rank(b.polarity) - rank(a.polarity);
  if (pr !== 0) return pr;
  return b.weight - a.weight || a.word.localeCompare(b.word, 'ko');
}

export function scorePatternStyleTraits(
  egogram: readonly EgoOkScaleScore[],
): PatternStyleTraitHit[] {
  const map: TraitScoreMap = new Map();
  const stages = stageMap(egogram);
  applySingleEgoTraits(map, stages);
  applyPairStyleTraits(map, stages);
  applyProfileTraits(map, stages);
  return Array.from(map.values()).sort(sortTraitHits);
}

/** 한줄에 쓸 2~3개 — 상충·주의 우선, 가중치 상위 */
export function pickSalientStyleTraits(
  scored: readonly PatternStyleTraitHit[],
  max = 3,
): PatternStyleTraitHit[] {
  if (!scored.length) {
    return [{ word: '균형', sources: ['CP·NP·A·FC·AC 권장'], weight: 1, polarity: 'recommend' }];
  }
  const hasSalient = scored.some((t) => t.polarity !== 'recommend');
  const pool = hasSalient ? scored.filter((t) => t.polarity !== 'recommend') : scored;
  let picked = pool.slice(0, max);
  if (picked.length < 2) {
    const extra = scored.filter((t) => !picked.includes(t));
    picked = [...picked, ...extra].slice(0, max);
  }
  return picked;
}

export function listAllStyleTraitRulesForDocs(): {
  single: typeof SINGLE_EGO_STYLE_TRAITS;
  pairs: typeof PAIR_STYLE_TRAIT_CATALOG;
} {
  return { single: SINGLE_EGO_STYLE_TRAITS, pairs: PAIR_STYLE_TRAIT_CATALOG };
}
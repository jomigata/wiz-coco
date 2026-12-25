/**
 * 이고그램 C–B–A 구간별 상호작용 원칙 (저활성 C 1~3 · 권장 B 4~6 · 고활성 A 7~9).
 * @see docs/internal-materials/ego-ok/egogram-cba-interaction-ko.md
 */
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_SCALE_PATTERN_ORDER, rawScoreToPlus243Tier, type Plus243Stage } from '@/lib/egogram243Plus';
import { isDeficitStage, isExcessStage, isUrgentRaiseStage } from '@/lib/egogramManualNineStage';

export type CbaBand = 'C' | 'B' | 'A';

export const EGO_CBA_BAND_LABEL: Record<CbaBand, string> = {
  C: '저활성(C·1~3)',
  B: '권장(B·4~6)',
  A: '고활성(A·7~9)',
};

/** 상담·문서용 원칙 문장 (규칙·에이전트 참조) */
export const EGO_CBA_INTERACTION_PRINCIPLES_KO = [
  '발현 측이 B(권장구간)일 때: 자기 기능을 안정적으로 쓰며 다른 자아상태에 과도한 부담이나 부정적 압력을 주지 않습니다.',
  '발현 측이 A(고활성)일 때: 에너지 과잉으로 다른 자아상태에 부정적 영향을 주기 쉽습니다.',
  '수신 측이 B일 때: 완충력이 있어 영향이 미미합니다.',
  '수신 측이 C일 때: 지지 기반이 약해 부정적 영향이 크게 나타납니다.',
  '발현 측이 C(저활성)일 때: 기능 부족으로 주변 균형이 흔들리거나, 상대 고활성 요인의 영향을 쉽게 받으며 동반 위축이 생길 수 있습니다.',
  '확장 범위: CP·NP·A·FC·AC 간 20개 방향성 쌍 전체에 대해 각 자아상태의 긍정·부정 특성 키워드를 반영한 역동으로 매핑할 수 있습니다.',
] as const;

export const EGO_PATTERN_TRAIT_LABEL: Record<EgoScaleId, string> = {
  CP: '비판적 부모(CP)',
  NP: '양육적 부모(NP)',
  A: '어른 자아(A)',
  FC: '자유로운 아이(FC)',
  AC: '순응하는 아이(AC)',
};

export function cbaBandFromStage(stage: Plus243Stage | number): CbaBand {
  if (isDeficitStage(stage)) return 'C';
  if (isExcessStage(stage)) return 'A';
  return 'B';
}

export function listDirectedEgoScalePairs(): Array<{ emitter: EgoScaleId; receiver: EgoScaleId }> {
  return EGO_SCALE_PATTERN_ORDER.flatMap((emitter) =>
    EGO_SCALE_PATTERN_ORDER.filter((receiver) => receiver !== emitter).map((receiver) => ({
      emitter,
      receiver,
    })),
  );
}

type PairBand = 'low' | 'ok' | 'high';

function bandOf(stage: number): PairBand {
  return cbaBandFromStage(stage) === 'C' ? 'low' : cbaBandFromStage(stage) === 'A' ? 'high' : 'ok';
}

function trait(id: EgoScaleId): string {
  return EGO_PATTERN_TRAIT_LABEL[id];
}

/** 발현·수신 역할 — 고활성(A) 우선, 동일하면 단계 높은 쪽 */
export function resolveEmitterReceiver(
  leftId: EgoScaleId,
  leftStage: number,
  rightId: EgoScaleId,
  rightStage: number,
): {
  emitterId: EgoScaleId;
  emitterStage: number;
  receiverId: EgoScaleId;
  receiverStage: number;
} {
  const leftBand = cbaBandFromStage(leftStage);
  const rightBand = cbaBandFromStage(rightStage);
  const rank: Record<CbaBand, number> = { C: 0, B: 1, A: 2 };
  if (rank[leftBand] !== rank[rightBand]) {
    return rank[leftBand] > rank[rightBand]
      ? { emitterId: leftId, emitterStage: leftStage, receiverId: rightId, receiverStage: rightStage }
      : { emitterId: rightId, emitterStage: rightStage, receiverId: leftId, receiverStage: leftStage };
  }
  if (leftStage !== rightStage) {
    return leftStage > rightStage
      ? { emitterId: leftId, emitterStage: leftStage, receiverId: rightId, receiverStage: rightStage }
      : { emitterId: rightId, emitterStage: rightStage, receiverId: leftId, receiverStage: leftStage };
  }
  return { emitterId: leftId, emitterStage: leftStage, receiverId: rightId, receiverStage: rightStage };
}

/** 방향성 1쌍 — C–B–A 원칙 + 자아 키워드 */
export function describeDirectedCbaInteraction(
  emitterId: EgoScaleId,
  emitterStage: number,
  receiverId: EgoScaleId,
  receiverStage: number,
): string {
  const eBand = cbaBandFromStage(emitterStage);
  const rBand = cbaBandFromStage(receiverStage);
  const e = trait(emitterId);
  const r = trait(receiverId);

  if (eBand === 'B' && rBand === 'B') {
    return `${e}와 ${r} 모두 권장(B)이라 서로 안정적으로 작동하며 과도한 압력을 주지 않습니다.`;
  }
  if (eBand === 'B' && rBand === 'C') {
    return `${e}는 권장(B)으로 비교적 안정적이나, ${r}는 저활성(C)이라 기능 부족·위축이 주변 균형을 흔들 수 있습니다.`;
  }
  if (eBand === 'B' && rBand === 'A') {
    return `${e}는 권장(B)이지만 ${r}의 고활성(A) 과잉이 관계에서 먼저 드러나기 쉽습니다.`;
  }
  if (eBand === 'A' && rBand === 'B') {
    return `${e}가 고활성(A)으로 발현될 때 과한 특성이 먼저 나타나기 쉽고, ${r}는 권장(B)이라 완충되어 영향이 상대적으로 작습니다.`;
  }
  if (eBand === 'A' && rBand === 'C') {
    return `${e}의 고활성(A) 과잉이 ${r}의 저활성(C)을 더 누르기 쉽습니다. 지지 기반이 약해 부정적 영향이 큽니다.`;
  }
  if (eBand === 'A' && rBand === 'A') {
    return `${e}와 ${r} 모두 고활성(A)이라 과한 특성이 서로 이어지기 쉽습니다.`;
  }
  if (eBand === 'C' && rBand === 'B') {
    return `${e}의 저활성(C)으로 기능이 부족할 때 ${r}의 권장(B)만으로는 균형이 흔들릴 수 있습니다.`;
  }
  if (eBand === 'C' && rBand === 'C') {
    return `${e}와 ${r} 모두 저활성(C)이라 서로 도움을 주고받을 힘이 약하고 동반 위축이 생기기 쉽습니다.`;
  }
  if (eBand === 'C' && rBand === 'A') {
    return `${e}가 저활성(C)일 때 ${r}의 고활성(A) 압력을 받기 쉽고, 함께 위축되거나 한쪽만 과하게 보일 수 있습니다.`;
  }
  return `${e}(${EGO_CBA_BAND_LABEL[eBand]})와 ${r}(${EGO_CBA_BAND_LABEL[rBand]})의 조합을 C–B–A 원칙으로 살펴봅니다.`;
}

export type EgogramPairInfluence = {
  influence: string;
  counsel: string;
  attention: boolean;
  /** 방향성 역동 (발현 → 수신) */
  directedInfluence: string;
};

/**
 * CP–NP, FC–AC 등 **무순서 쌍** 상담 브리프용.
 * 기존 조언(counsel)은 유지하고 influence는 C–B–A 규칙 문장을 사용합니다.
 */
export function buildEgogramPairInfluence(
  leftId: EgoScaleId,
  leftStage: number,
  rightId: EgoScaleId,
  rightStage: number,
): EgogramPairInfluence {
  const { emitterId, emitterStage, receiverId, receiverStage } = resolveEmitterReceiver(
    leftId,
    leftStage,
    rightId,
    rightStage,
  );
  const directedInfluence = describeDirectedCbaInteraction(
    emitterId,
    emitterStage,
    receiverId,
    receiverStage,
  );

  const left = bandOf(leftStage);
  const right = bandOf(rightStage);
  const gap = Math.abs(leftStage - rightStage);
  const higherId = leftStage >= rightStage ? leftId : rightId;
  const bothUrgent = isUrgentRaiseStage(leftStage) && isUrgentRaiseStage(rightStage);

  let influence = directedInfluence;
  let counsel: string;
  let attention: boolean;

  if (left === 'low' && right === 'low') {
    influence = bothUrgent
      ? '둘 다 1~2단계(저활성 C)라, 서로 도움을 주고받을 힘이 아직 약합니다.'
      : '둘 다 부족(1~3단계·저활성 C)이라, 서로 도움을 주고받을 힘이 아직 약합니다.';
    counsel = `${trait(leftId)}와 ${trait(rightId)}를 각각 한 단계씩 키웁니다.`;
    attention = true;
  } else if (left === 'high' && right === 'high') {
    influence =
      gap === 0
        ? '둘 다 7~9단계(고활성 A)라, 과한 특성이 서로 이어지기 쉽습니다.'
        : `둘 다 7~9단계(고활성 A)이고 차이가 ${gap}단계라, 더 높은 ${trait(higherId)}의 과한 특성이 먼저 이어집니다.`;
    counsel = `더 높은 ${trait(higherId)}부터 한 단계 내립니다.`;
    attention = true;
  } else if ((left === 'low' && right === 'high') || (left === 'high' && right === 'low')) {
    const highId = left === 'high' ? leftId : rightId;
    const lowId = left === 'low' ? leftId : rightId;
    influence = `${trait(highId)}의 과한 특성이, 이미 낮은 ${trait(lowId)}를 더 누르기 쉽습니다.`;
    counsel = `${trait(lowId)}는 한 단계 올리고, ${trait(highId)}는 한 단계 내립니다.`;
    attention = true;
  } else if (left === 'ok' && right === 'ok') {
    if (gap <= 1) {
      influence = '둘 다 권장 구간(4~6·B)이라, 서로의 특성이 크게 흔들리지 않습니다.';
      counsel = '지금 높이를 유지합니다.';
      attention = false;
    } else {
      influence = `둘 다 권장 구간(B)이지만 차이가 ${gap}단계라, ${trait(higherId)}의 특성이 관계에서 먼저 보입니다.`;
      counsel = '내담자가 원할 때만, 4~6단계 안에서 한 단계씩 맞춥니다.';
      attention = gap >= 3;
    }
  } else if ((left === 'high' && right === 'ok') || (left === 'ok' && right === 'high')) {
    const okId = left === 'ok' ? leftId : rightId;
    const highId = left === 'high' ? leftId : rightId;
    const okStage = left === 'ok' ? leftStage : rightStage;
    influence = `관계에서는 ${trait(highId)}의 과한 특성이 먼저 나타나기 쉽습니다.`;
    counsel =
      okStage >= 6
        ? `${trait(highId)}만 한 단계 낮추고, ${trait(okId)}는 권장 구간의 맨 위라 그대로 둡니다. 더 올리면 과잉이 됩니다.`
        : `${trait(highId)}만 한 단계 낮추고, ${trait(okId)}는 권장 구간이라 그대로 둡니다.`;
    attention = true;
  } else {
    const lowId = left === 'low' ? leftId : rightId;
    const okId = left === 'ok' ? leftId : rightId;
    influence = `${trait(okId)}는 권장 구간을 유지하고, ${trait(lowId)}는 에너지가 낮아 위축되기 쉽습니다.`;
    counsel = `${trait(lowId)}를 한 단계 키웁니다. ${trait(okId)}는 권장 구간을 유지합니다.`;
    attention = true;
  }

  return { influence, counsel, attention, directedInfluence };
}

/** 20방향 쌍 테이블 (단계 맵 기준) */
export function buildDirectedCbaInteractionTable(
  stages: Partial<Record<EgoScaleId, Plus243Stage>>,
): Array<{ emitter: EgoScaleId; receiver: EgoScaleId; text: string }> {
  return listDirectedEgoScalePairs().flatMap(({ emitter, receiver }) => {
    const es = stages[emitter];
    const rs = stages[receiver];
    if (es == null || rs == null) return [];
    return [
      {
        emitter,
        receiver,
        text: describeDirectedCbaInteraction(emitter, es, receiver, rs),
      },
    ];
  });
}

export function plus243StagesFromEgogram(
  egogram: readonly EgoOkScaleScore[],
): Partial<Record<EgoScaleId, Plus243Stage>> {
  return Object.fromEntries(
    egogram.map((s) => [s.id, rawScoreToPlus243Tier(s.raw).stage]),
  ) as Partial<Record<EgoScaleId, Plus243Stage>>;
}
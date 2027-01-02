import {
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
import { POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT } from '@/lib/egoOkPolarityAtAGlance';
import { polaritySelfHelpDaPolish } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 부정성 상담 — 말·생각 대신 쓰는 표현 (조사 포함) */
const NEG_EXPR_THOUGHT_OBJ = '부정적인 표현·생각을';
const NEG_EXPR_THOUGHT_SUBJ = '부정적인 표현·생각이';

/** 부정 %·243+ 권장구간(4~6) 조합 — 조절 우선순위 */
export type PolarityPlus243AdjustKind =
  | 'maintain'
  | 'polarity_prevent'
  | 'polarity_first'
  | 'energy_first'
  | 'both'
  | 'energy_primary';

export function classifyPolarityPlus243AdjustKind(
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): PolarityPlus243AdjustKind {
  const inRec = isPlus243RecommendedStage(stage);
  const negElevated = band !== 'within40';
  const negHigh = band === '51-60' || band === 'over60';

  if (inRec && band === 'within40') return 'maintain';
  if (inRec && band === '41-50') return 'polarity_prevent';
  if (inRec && negHigh) return 'polarity_first';

  if (stage <= 3) {
    return negElevated ? 'polarity_first' : 'energy_first';
  }
  if (stage >= 7) {
    return negElevated ? 'both' : 'energy_primary';
  }

  return negHigh ? 'polarity_first' : 'polarity_prevent';
}

const KIND_PROSE: Record<
  PolarityPlus243AdjustKind,
  (ctx: { scaleId: EgoScaleId; stage: Plus243Stage; band: EgogramNegativeBand }) => string
> = {
  maintain: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 권장 에너지(4~6)이고 부정도 40% 이하이다. 이 자아는 잘 쓰이고 있는 편이니 유지하고, 시간은 다른 자아나 다른 탭에 둔다`,
  polarity_prevent: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계 에너지는 권장구간이다. 1순위는 에너지를 건드리기보다 ${NEG_EXPR_THOUGHT_SUBJ} 더 오르지 않게 막는 것이고, 실전에서 쓸 대안 표현 한 가지부터 먼저 본다`,
  polarity_first: ({ scaleId, stage, band }) =>
    stage <= 3 && band !== 'within40'
      ? `${scaleId} ${stage}단계는 243+ 권장(4~6)보다 낮아 에너지가 부족한 편이다. 부정 %가 높을 때는 에너지를 무리하게 키우기보다, 자기비판·무기력·회피를 살피고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 본다. 243+패턴 (${stage}단계)의 에너지는 그다음에 함께 맞춘다`
      : `${scaleId} ${stage}단계 에너지는 권장구간이다. 1순위는 부정 진술 동의(비판·제약 쪽)를 줄이고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 다룬다. 부정성 탭 과제를 중심에 둔다`,
  energy_first: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 권장(4~6)보다 낮아 에너지가 부족한 편이다. 부정 %는 40% 이하이므로 1순위는 243+에서 단계·에너지를 맞추는 것이고, ${NEG_EXPR_THOUGHT_OBJ} 유지·보조로 짧게만 본다`,
  both: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 과잉(7~9)이고 부정 동의도 높다. 에너지 조절과 부정적인 표현·생각·행동을 한 면담에서 함께 보고, 관계·충동·통제 쪽 리스크를 본다`,
  energy_primary: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 과잉(7~9)이 핵심이다. 부정 %가 낮아도 1순위는 과잉 에너지를 조절하는 것이고, 억누름·번아웃·폭발 같은 신호는 부정성 탭으로 보조 점검한다`,
};

/** 상담 포인트·한눈요약 — 243+ 단계와 부정 구간 짝지은 조절 우선 문장 */
export function describePolarityPlus243AdjustmentCounsel(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): string {
  const kind = classifyPolarityPlus243AdjustKind(stage, band);
  return polaritySelfHelpDaPolish(KIND_PROSE[kind]({ scaleId, stage, band }));
}

export function describePolarityPlus243AdjustmentCounselFromScale(
  scale: EgoOkScaleScore,
  band: EgogramNegativeBand,
): string {
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  return describePolarityPlus243AdjustmentCounsel(scale.id, stage, band);
}

const STATUS_REC_LABEL = '권장구간';

/** CP~AC 「지금 상태」— 부정 51% 이상 구간(51–60, 61%↑) */
export function statusEnergyWordingUsesPolarity(negativeBand?: EgogramNegativeBand): boolean {
  if (!negativeBand) return false;
  return negativeBand === '51-60' || negativeBand === 'over60';
}

function statusNegAtLeastPriorityMin(negativeBand: EgogramNegativeBand): boolean {
  return statusEnergyWordingUsesPolarity(negativeBand);
}

/** CP~AC 「지금 상태」— 부족·과잉일 때 한 단계 키우기 한 줄 */
export function describeStatusScaleEnergyRaiseLine(
  scaleId: EgoScaleId,
  _stage: Plus243Stage,
  negativeBand?: EgogramNegativeBand,
): string {
  if (!negativeBand) {
    return `먼저 ${scaleId} 에너지를 한 단계 키우는 것이 중요합니다.`;
  }
  if (statusNegAtLeastPriorityMin(negativeBand)) {
    return (
      `부정 %가 ${POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT}% 이상일 때는 ${scaleId} 에너지를 무리하게 키우기보다 자기비판·무기력·회피를 살피고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 보고, ` +
      `${scaleId} 단계·에너지는 그다음에 한 단계 맞춥니다.`
    );
  }
  if (negativeBand === 'within40') {
    return (
      `부정 %가 40% 이하이므로 먼저 ${scaleId} 에너지를 한 단계 키우는 것이 중요하고, ` +
      `${NEG_EXPR_THOUGHT_OBJ} 짧게만 점검합니다.`
    );
  }
  return `먼저 ${scaleId} 에너지를 한 단계 키우는 것이 중요합니다.`;
}

export function describeStatusDeficitRaisePriorityTail(
  _focusStage: Plus243Stage,
  negativeBand?: EgogramNegativeBand,
): string {
  if (!negativeBand) {
    return '높낮이 비교보다 먼저 각각 한 단계씩 에너지를 키우는 것이 중요합니다.';
  }
  if (statusNegAtLeastPriorityMin(negativeBand)) {
    return (
      `부정 %가 ${POLARITY_GLANCE_PRIORITY_MIN_NEGATIVE_PCT}% 이상일 때는 무리하게 키우기보다 자기비판·무기력·회피를 살피고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 보고, ` +
      `각 자아 단계·에너지는 그다음에 한 단계씩 맞춥니다.`
    );
  }
  if (negativeBand === 'within40') {
    return '부정 %가 40% 이하이므로 높낮이 비교보다 먼저 각각 한 단계씩 에너지를 키우는 것이 중요합니다.';
  }
  return '높낮이 비교보다 먼저 각각 한 단계씩 에너지를 키우는 것이 중요합니다.';
}

/** CP~AC 「지금 상태」— 둘 다 부족일 때 키우기 우선 한 줄 */
export function describeStatusBothDeficitRaiseLine(
  leftId: EgoScaleId,
  rightId: EgoScaleId,
  focusStage: Plus243Stage,
  negativeBand?: EgogramNegativeBand,
): string {
  const head = `${leftId}와 ${rightId} 에너지가 모두 낮은 편(부족)입니다. 서로 영향을 주고받을 힘이 약하므로, `;
  return `${head}${describeStatusDeficitRaisePriorityTail(focusStage, negativeBand)}`;
}

/** 권장(4~6) 「지금 상태」— 한 단계만 미세 조절 안내 */
export function describeStatusRecommendedEnergyMicroAdjust(
  negativeBand?: EgogramNegativeBand,
): string {
  const microStable = `에너지를 한 단계만 키우거나 낮춰도 ${STATUS_REC_LABEL} 안이면 굳이 바꿀 필요 없이, 지금처럼 쓰는 편이 안정적입니다.`;
  if (!negativeBand || negativeBand === 'within40' || negativeBand === '41-50') {
    return microStable;
  }
  if (statusNegAtLeastPriorityMin(negativeBand)) {
    return (
      `1순위는 ${NEG_EXPR_THOUGHT_OBJ} 먼저 다루는 것이고, 에너지는 한 단계만 움직여도 ${STATUS_REC_LABEL} 안이면 굳이 바꿀 필요 없습니다.`
    );
  }
  return microStable;
}

/** 부족 구간 「권장」 줄 — 한 단계 올리기 */
export function describeStatusDeficitRaiseRecommendTail(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  nextStage: Plus243Stage,
  strengthHint: string,
  negativeBand?: EgogramNegativeBand,
): string {
  const rec = STATUS_REC_LABEL;
  const base =
    `한 단계 올리면 ${nextStage}단계에 들어옵니다 (${rec}). ${strengthHint} ` +
    `급하게 여러 단계를 올리지 말고, 한 단계만 목표로 하세요.`;
  if (!negativeBand) return base;
  if (statusNegAtLeastPriorityMin(negativeBand)) {
    return (
      `여유가 되면 한 단계 올려 ${nextStage}단계(${rec})를 목표로 잡되, 그 전에 ${NEG_EXPR_THOUGHT_OBJ} 먼저 봅니다. ` +
      `${strengthHint} 급하게 여러 단계를 올리지 말고, 한 단계만 목표로 하세요.`
    );
  }
  if (negativeBand === 'within40') {
    return (
      `부정 %가 낮으므로 한 단계 올리면 ${nextStage}단계에 들어옵니다 (${rec}). ${strengthHint} ` +
      `급하게 여러 단계를 올리지 말고, 한 단계만 목표로 하세요.`
    );
  }
  return base;
}

/** 과잉 구간 「권장」 줄 — 한 단계 내리기 */
export function describeStatusExcessLowerRecommendTail(
  scaleId: EgoScaleId,
  _stage: Plus243Stage,
  prevStage: Plus243Stage,
  strengthHint: string,
  negativeBand?: EgogramNegativeBand,
): string {
  const rec = STATUS_REC_LABEL;
  const base =
    `한 단계 내리면 ${prevStage}단계에 가까워집니다 (${rec}). ${strengthHint} ` +
    `한 번에 여러 단계 내리기보다 한 단계만 목표로 하세요.`;
  if (!negativeBand) return base;
  if (statusNegAtLeastPriorityMin(negativeBand)) {
    return (
      `과잉 ${scaleId}를 한 단계 내려 ${prevStage}단계(${rec})에 가깝게 하면서 자기비판·억누름·충동과 함께 ${NEG_EXPR_THOUGHT_OBJ} 봅니다. ` +
      `${strengthHint} 한 번에 여러 단계 내리기보다 한 단계만 목표로 하세요.`
    );
  }
  if (negativeBand === 'within40') {
    return (
      `부정 %가 낮아도 먼저 한 단계 내려 ${prevStage}단계(${rec})에 가깝게 하고, ` +
      `${NEG_EXPR_THOUGHT_OBJ} 부정성 탭에서 보조 점검합니다. ${strengthHint} 한 번에 여러 단계 내리기보다 한 단계만 목표로 하세요.`
    );
  }
  return base;
}

/** 한눈요약 — CP(5단계·주의)처럼 짧게 */
export function polarityPlus243AdjustGlanceChip(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): string {
  const kind = classifyPolarityPlus243AdjustKind(stage, band);
  const kindShort: Record<PolarityPlus243AdjustKind, string> = {
    maintain: '유지',
    polarity_prevent: '부정 예방',
    polarity_first: '부정 우선',
    energy_first: '에너지 우선',
    both: '에너지·부정 병행',
    energy_primary: '과잉 우선',
  };
  return `${scaleId}(${stage}단·${kindShort[kind]})`;
}

export function needsPolarityPlus243AdjustCounselFocus(
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): boolean {
  if (band !== 'within40') return true;
  return !isPlus243RecommendedStage(stage);
}
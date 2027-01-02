/**
 * 부정성 % 해석 규칙 — 243+ 9단계(척도 합)와의 관계·상담 우선순위
 * @see docs/internal-materials/ego-ok/README.md (243+ 9단계)
 */
import { plus243StageBand, rawScoreToPlus243Tier, type Plus243Stage } from '@/lib/egogram243Plus';
import type { EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
import { polaritySelfHelpDaPolish } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 권장 4~6단계 */
export const PLUS243_RECOMMENDED_STAGE_MIN = 4;
export const PLUS243_RECOMMENDED_STAGE_MAX = 6;

export function isPlus243StageInRecommended(stage: Plus243Stage): boolean {
  return stage >= PLUS243_RECOMMENDED_STAGE_MIN && stage <= PLUS243_RECOMMENDED_STAGE_MAX;
}

/** 해석 기준 카드 — 타이틀 바로 아래 한 줄 */
export const POLARITY_INTERPRETATION_CRITERIA_LEAD =
  '243+ 9단계는 자아별 척도 합(에너지 양·권장 4~6), 부정 %는 긍·부 5문항 동의 비율(진술 방향)입니다. 같은 자아에서 짝지어 읽고, 면담 순서는 단계가 권장 밖인 축을 먼저 둔 뒤 부정 %로 말·행동 과제를 좁힙니다.';

/** 상담 순서·종합 해석 블록용 */
export const POLARITY_COUNSEL_ORDER_VS_STAGE_NOTE =
  '부정 %만으로 면담 순서를 앞당기지 않습니다. 타당도·속마음 다음, 243+ 권장(4~6) 밖 이고 자아를 우선하고 이 탭에서 표현·말투를 구체화합니다.';

export type PolarityStageNegReadPriority = 'stageFirst' | 'balanced' | 'negExpressionFirst' | 'bothUrgent';

/** 9단계 밴드 × 부정 구간 → 해석 시 무엇을 앞세울지 */
export function polarityStageNegReadPriority(
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): PolarityStageNegReadPriority {
  const energyBand = plus243StageBand(stage);
  const negElevated = band !== 'within40';
  const negHigh = band === '51-60' || band === 'over60';

  if (energyBand === 'deficit') return negElevated ? 'bothUrgent' : 'stageFirst';
  if (energyBand === 'excess') return negHigh ? 'bothUrgent' : 'stageFirst';
  if (energyBand === 'normal') {
    if (negHigh) return 'negExpressionFirst';
    if (negElevated) return 'balanced';
    return 'balanced';
  }
  return 'balanced';
}

const PRIORITY_COUNSEL_HINT: Record<PolarityStageNegReadPriority, string> = {
  stageFirst:
    '243+ 단계(에너지 양)를 먼저 보고, 부정 %는 보조로 말·습관만 짧게 짚습니다.',
  balanced:
    '권장 단계이므로 유지·강점을 전제로, 부정 % 구간에 맞춰 말·행동 한 가지를 조절합니다.',
  negExpressionFirst:
    '에너지 양은 권장이나 부정 동의가 높아, 이번 면담에서는 표현·말투·루틴을 중심에 둡니다.',
  bothUrgent:
    '에너지 위치(부족·과잉)와 부정 %가 함께 높아, 단계 조절과 부정 말·행동을 같은 자아에서 함께 다룹니다.',
};

export function polarityStageNegCounselHint(stage: Plus243Stage, band: EgogramNegativeBand): string {
  return PRIORITY_COUNSEL_HINT[polarityStageNegReadPriority(stage, band)];
}

export function polarityPlus243StageForScale(
  egogram: readonly EgoOkScaleScore[],
  scaleId: EgoScaleId,
): Plus243Stage {
  const scale = egogram.find((s) => s.id === scaleId);
  return scale ? rawScoreToPlus243Tier(scale.raw).stage : 5;
}

/** 한눈 요약 — 243+와 부정 %를 한 줄로 연결 (egogram 필요) */
export function buildPolarityAtAGlancePlus243BridgeLine(
  egogram: readonly EgoOkScaleScore[],
): string {
  const outside = egogram
    .filter((s) => !isPlus243StageInRecommended(rawScoreToPlus243Tier(s.raw).stage))
    .map((s) => s.id);
  if (!outside.length) {
    return polaritySelfHelpDaPolish(
      '다섯 자아 모두 243+ 권장(4~6단계)이면 부정 %는 말투·진술 방향 점검용이고, 51% 이상부터 상담 우선에 올립니다',
    );
  }
  const ids = outside.join('·');
  return polaritySelfHelpDaPolish(
    `243+ 권장 밖 ${ids}는 9단계·에너지 과제를 먼저 두고, 부정 %는 같은 자아에서 말·행동으로 이어집니다`,
  );
}

/** overview 요약 문장 — 권장·주의 혼재 시 243+ 맥락 한 문장 */
export function polarityOverviewSummaryPlus243Clause(egogram: readonly EgoOkScaleScore[]): string {
  const outsideCount = egogram.filter(
    (s) => !isPlus243StageInRecommended(rawScoreToPlus243Tier(s.raw).stage),
  ).length;
  if (outsideCount === 0) {
    return ' 9단계는 모두 권장(4~6)이므로 부정 % 구간으로 표현·말투를 좁히면 됩니다.';
  }
  return ` 9단계 권장 밖 ${outsideCount}곳은 에너지를 먼저 보고, 부정 %는 각 자아의 말·행동 과제로 연결하세요.`;
}
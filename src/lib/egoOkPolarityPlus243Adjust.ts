import {
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
import { polaritySelfHelpDaPolish } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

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
    return negElevated ? 'energy_first' : 'energy_first';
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
    `${scaleId} ${stage}단계는 권장 에너지(4~6)이고 부정 40% 이하이므로 이 축은 유지하고 다른 자아·다른 탭에 시간을 둔다`,
  polarity_prevent: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 권장 에너지이나 부정이 올라가는 주의 구간이다. 243+ 에너지 단계는 유지하고 부정 말·생각이 더 오르지 않게 실전 말 한 가지부터 본다`,
  polarity_first: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계 에너지는 권장(4~6)에 가깝다. 에너지 양보다 부정 진술 동의(비판·제약 자아상) 조절이 먼저이며 부정성 탭 과제를 중심에 둔다`,
  energy_first: ({ scaleId, stage, band }) =>
    band === 'within40'
      ? `${scaleId} ${stage}단계는 권장(4~6) 밖·에너지 부족(1~3)이다. 부정 40% 이하는 유지하고 243+ 단계·에너지 보강을 부정성 말 교정보다 먼저 둔다`
      : `${scaleId} ${stage}단계는 권장(4~6) 밖·에너지 부족 쪽이다. 부정 %가 높아도 키우기보다 자기비판·무기력·회피를 먼저 보고, 243+ 에너지 조절을 부정성 말 교정보다 앞에 둔다`,
  both: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 과잉(7~9)이고 부정 동의도 높다. 243+ 에너지 조절과 부정 말·행동을 같은 면담에서 함께 다루며 관계·충동·통제 리스크를 본다`,
  energy_primary: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 과잉(7~9)이 핵심이다. 부정 %가 낮아도 과잉 자체를 먼저 조절하고, 억누름·번아웃·폭발 여부는 부정성 탭으로 보조 점검한다`,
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
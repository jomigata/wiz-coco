import {
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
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
    `${scaleId} ${stage}단계 에너지는 권장(4~6)에 가깝다. 1순위는 에너지를 건드리기보다 ${NEG_EXPR_THOUGHT_SUBJ} 더 오르지 않게 막는 것이고, 실전에서 쓸 대안 표현 한 가지부터 먼저 본다`,
  polarity_first: ({ scaleId, stage, band }) =>
    stage <= 3 && band !== 'within40'
      ? `${scaleId} ${stage}단계는 243+ 권장(4~6)보다 낮아 에너지가 부족한 편이다. 부정 %가 높을 때는 에너지를 무리하게 키우기보다, 자기비판·무기력·회피를 살피고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 본다. 243+패턴 (${stage}단계)의 에너지는 그다음에 함께 맞춘다`
      : `${scaleId} ${stage}단계 에너지는 권장(4~6)에 가깝다. 1순위는 부정 진술 동의(비판·제약 쪽)를 줄이고 ${NEG_EXPR_THOUGHT_OBJ} 먼저 다룬다. 부정성 탭 과제를 중심에 둔다`,
  energy_first: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 권장(4~6)보다 낮아 에너지가 부족한 편이다. 부정 %는 40% 이하이므로 1순위는 243+에서 단계·에너지를 맞추는 것이고, ${NEG_EXPR_THOUGHT_OBJ} 유지·보조로 짧게만 본다`,
  both: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 과잉(7~9)이고 부정 동의도 높다. 에너지 조절과 부정적인 표현·생각·행동을 한 면담에서 함께 보고, 관계·충동·통제 쪽 리스크를 본다`,
  energy_primary: ({ scaleId, stage }) =>
    `${scaleId} ${stage}단계는 243+ 과잉(7~9)이 핵심이다. 부정 %가 낮아도 1순위는 과잉 에너지를 조절하는 것이고, 억누름·번아웃·폭발 같은 신호는 부정성 탭으로 보조 점검한다`,
};

/** 부정성 분석 차트 옆 — 2줄 이내 짧은 안내 */
const KIND_PROSE_METRIC: Record<
  PolarityPlus243AdjustKind,
  (ctx: { scaleId: EgoScaleId; stage: Plus243Stage; band: EgogramNegativeBand }) => readonly string[]
> = {
  maintain: ({ scaleId, stage }) => [
    `${scaleId} ${stage}단계·부정 % 모두 괜찮다. 이 축은 유지한다.`,
  ],
  polarity_prevent: ({ scaleId, stage }) => [
    `${scaleId} ${stage}단계는 권장 에너지다. ${NEG_EXPR_THOUGHT_SUBJ} 더 오르지 않게 막고, 대안 표현부터 본다.`,
  ],
  polarity_first: ({ scaleId, stage, band }) =>
    stage <= 3 && band !== 'within40'
      ? [
          `${scaleId} ${stage}단계는 에너지 부족(권장 4~6 밖). 무리한 키우기보다 자기비판·무기력·회피와 ${NEG_EXPR_THOUGHT_OBJ} 먼저 본다.`,
          `243+패턴 (${stage}단계) 에너지는 그다음 함께 맞춘다.`,
        ]
      : [
          `${scaleId} ${stage}단계는 권장 에너지다. ${NEG_EXPR_THOUGHT_OBJ} 먼저 다루고 부정성 과제를 중심에 둔다.`,
        ],
  energy_first: ({ scaleId, stage }) => [
    `${scaleId} ${stage}단계는 에너지 부족(권장 밖)이다. 243+ 단계·에너지를 먼저 맞춘다.`,
    `${NEG_EXPR_THOUGHT_OBJ} 유지·보조로만 짧게 본다.`,
  ],
  both: ({ scaleId, stage }) => [
    `${scaleId} ${stage}단계 과잉·부정 동의 모두 높다. 에너지와 ${NEG_EXPR_THOUGHT_OBJ} 함께 본다.`,
    `관계·충동·통제 리스크를 점검한다.`,
  ],
  energy_primary: ({ scaleId, stage }) => [
    `${scaleId} ${stage}단계는 과잉이 핵심이다. 에너지 조절을 먼저 한다.`,
    `억누름·번아웃·폭발은 부정성 탭으로 보조 점검한다.`,
  ],
};

function polishMetricLines(lines: readonly string[]): string[] {
  return lines.map((line) => polaritySelfHelpDaPolish(line));
}

/** 그래프 옆 243+·부정 조절 안내 (최대 2줄) */
export function describePolarityPlus243AdjustmentMetricLines(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  band: EgogramNegativeBand,
): string[] {
  const kind = classifyPolarityPlus243AdjustKind(stage, band);
  return polishMetricLines(KIND_PROSE_METRIC[kind]({ scaleId, stage, band }));
}

export function describePolarityPlus243AdjustmentMetricLinesFromScale(
  scale: EgoOkScaleScore,
  band: EgogramNegativeBand,
): string[] {
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  return describePolarityPlus243AdjustmentMetricLines(scale.id, stage, band);
}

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
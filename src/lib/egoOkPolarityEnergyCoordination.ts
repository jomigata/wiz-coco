import {
  isPlus243RecommendedStage,
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 부정 41%↑(권장 초과)이고 243+가 권장(4~6) 밖일 때만 에너지·부정 조율 문구 */
export const POLARITY_ENERGY_NOTE_MIN_NEGATIVE_PCT = 41;

export type PolarityEnergyCoordinationPriority = 'energyFirst' | 'together';

export function polarityEnergyCoordinationPriority(
  stage: Plus243Stage,
): PolarityEnergyCoordinationPriority {
  return plus243StageBand(stage) === 'deficit' ? 'energyFirst' : 'together';
}

export function needsPolarityEnergyCoordinationNote(
  negativePct: number,
  stage: Plus243Stage,
): boolean {
  return (
    negativePct >= POLARITY_ENERGY_NOTE_MIN_NEGATIVE_PCT && !isPlus243RecommendedStage(stage)
  );
}

function stageBandKorean(stage: Plus243Stage): string {
  const band = plus243StageBand(stage);
  return band === 'deficit' ? '부족' : band === 'excess' ? '과함' : '보통';
}

/** 자아별 상담 포인트 — 긴 문장(합쇼체) */
export function buildPolarityEnergyCoordinationCounselLine(
  scaleId: EgoScaleId,
  negativePct: number,
  stage: Plus243Stage,
): string | null {
  if (!needsPolarityEnergyCoordinationNote(negativePct, stage)) return null;
  const bandKo = stageBandKorean(stage);
  if (polarityEnergyCoordinationPriority(stage) === 'energyFirst') {
    return (
      `${scaleId} ${stage}단계는 243+ 권장(4~6) 밖의 ${bandKo} 구간이므로, ` +
      `에너지를 한 단계 끌어올리는 조절을 부정 ${negativePct}%·말투 교정보다 먼저 상담에 넣습니다. ` +
      `부정성은 에너지가 조금 안정된 뒤 짧게 점검합니다.`
    );
  }
  return (
    `${scaleId} ${stage}단계는 권장 밖의 ${bandKo} 구간이며 부정 ${negativePct}%와 겹칩니다. ` +
    `과잉 에너지 조절과 부정 말·행동 조절을 같은 면담에서 함께 다루는 것이 좋습니다.`
  );
}

export function buildPolarityEnergyCoordinationCounselLineForScale(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  negativePct?: number,
): string | null {
  const neg =
    negativePct ??
    (scale.positiveRaw + scale.negativeRaw > 0
      ? Math.round((scale.negativeRaw / (scale.positiveRaw + scale.negativeRaw)) * 100)
      : 0);
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  return buildPolarityEnergyCoordinationCounselLine(scaleId, neg, stage);
}

/** 한눈 요약·메트릭 — 짧은 평서 한 줄 */
export function buildPolarityEnergyCoordinationGlanceClause(
  scaleId: EgoScaleId,
  negativePct: number,
  stage: Plus243Stage,
): string | null {
  if (!needsPolarityEnergyCoordinationNote(negativePct, stage)) return null;
  const bandKo = stageBandKorean(stage);
  if (polarityEnergyCoordinationPriority(stage) === 'energyFirst') {
    return (
      `${scaleId} ${stage}단계(${bandKo})는 에너지 보강을 부정 ${negativePct}% 조절보다 먼저 잡는다`
    );
  }
  return `${scaleId} ${stage}단계(${bandKo})·부정 ${negativePct}%는 에너지와 말투를 같이 다룬다`;
}

export function scaleByIdFromEgogram(
  egogram: readonly EgoOkScaleScore[],
): Record<EgoScaleId, EgoOkScaleScore> {
  return Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
}

/** 한눈 요약 상담 방향 첫 줄 — 최우선 자아에 맞춤 */
export function buildPolarityGlanceCounselLeadWithEnergy(
  top: { id: EgoScaleId; negativePct: number },
  scalesById: Record<EgoScaleId, EgoOkScaleScore> | undefined,
  focusIds: string,
): string {
  const scale = scalesById?.[top.id];
  if (scale) {
    const stage = rawScoreToPlus243Tier(scale.raw).stage;
    const coord = buildPolarityEnergyCoordinationGlanceClause(top.id, top.negativePct, stage);
    if (coord) {
      return `우선 ${coord} 아래 자율치료 예시를 골라 쓴다`;
    }
  }
  return `우선 ${focusIds}에서 부정 말·행동을 한 가지 바꾸고 아래 자율치료 예시를 골라 쓴다`;
}

/** 한눈 요약 현황 — 권장 밖·부정 동시인 자아 나열 */
export function buildPolarityEnergyCoordinationOverviewHint(
  rows: { id: EgoScaleId; negativePct: number }[],
  scalesById: Record<EgoScaleId, EgoOkScaleScore> | undefined,
): string | null {
  if (!scalesById) return null;
  const hits: string[] = [];
  const energyFirst: EgoScaleId[] = [];
  const together: EgoScaleId[] = [];
  for (const row of rows) {
    if (row.negativePct < POLARITY_ENERGY_NOTE_MIN_NEGATIVE_PCT) continue;
    const scale = scalesById[row.id];
    if (!scale) continue;
    const stage = rawScoreToPlus243Tier(scale.raw).stage;
    if (!needsPolarityEnergyCoordinationNote(row.negativePct, stage)) continue;
    hits.push(row.id);
    if (polarityEnergyCoordinationPriority(stage) === 'energyFirst') energyFirst.push(row.id);
    else together.push(row.id);
  }
  if (!hits.length) return null;
  const parts: string[] = [];
  if (energyFirst.length) {
    parts.push(`${energyFirst.join('·')}는 243+ 부족이라 에너지 조절을 부정 말보다 먼저 본다`);
  }
  if (together.length) {
    parts.push(`${together.join('·')}는 과함·부정 %가 겹쳐 에너지와 말투를 같이 다룬다`);
  }
  return parts.join('. ');
}

export function polarityRowNeedsEnergyNote(
  row: { id: EgoScaleId; negativePct: number; band: EgogramNegativeBand },
  scale: EgoOkScaleScore | undefined,
): boolean {
  if (!scale || row.band === 'within40') return false;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  return needsPolarityEnergyCoordinationNote(row.negativePct, stage);
}

export function plus243StageBandLabelForCounsel(stage: Plus243Stage): string {
  return plus243StageBandLabel(plus243StageBand(stage));
}
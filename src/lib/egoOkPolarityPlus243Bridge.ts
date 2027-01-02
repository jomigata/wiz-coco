import {
  isPlus243RecommendedStage,
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243Stage,
  type Plus243StageBand,
} from '@/lib/egogram243Plus';
import { plus243BandParenLabel } from '@/lib/egoOkPlus243StageWording';
import { type EgogramNegativeBand, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { polaritySelfHelpDaPolish } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export type PolarityRegulationLead = 'energy' | 'polarity' | 'maintain';

export type PolarityPlus243RegulationPlan = {
  scaleId: EgoScaleId;
  stage: Plus243Stage;
  stageBand: Plus243StageBand;
  negativeBand: EgogramNegativeBand;
  negativePct: number;
  lead: PolarityRegulationLead;
  priorityOrderLabel: string;
  energyRegulation: string;
  polarityRegulation: string;
  combinedLine: string;
  priorityRank: number;
};

function energyRegulationPhrase(stage: Plus243Stage, stageBand: Plus243StageBand): string {
  if (stageBand === 'deficit') {
    return `9단계 ${stage}(${plus243StageBandLabel(stageBand)}) — 한 단계 보강·작은 실천으로 쓸 힘을 키운다`;
  }
  if (stageBand === 'excess') {
    return `9단계 ${stage}(${plus243StageBandLabel(stageBand)}) — 한 단계 낮춤·속도·강도를 먼저 조절한다`;
  }
  return `9단계 ${stage}(권장 4~6) — 에너지 양은 유지하고 과하게 올리지 않는다`;
}

function polarityRegulationPhrase(band: EgogramNegativeBand, negativePct: number): string {
  switch (band) {
    case 'within40':
      return `부정 ${negativePct}%(권장) — 긍정 말·행동을 유지·강화한다`;
    case '41-50':
      return `부정 ${negativePct}%(주의) — 더 오르지 않게 대안 말 한 문장을 쓴다`;
    case '51-60':
      return `부정 ${negativePct}%(강한 주의) — 비판·제약 말을 멈춤·대안 루틴으로 바꾼다`;
    default:
      return `부정 ${negativePct}%(개입 권고) — 즉시 멈춤 문장·안전·연계를 함께 본다`;
  }
}

function resolveRegulationLead(
  stageBand: Plus243StageBand,
  negativeBand: EgogramNegativeBand,
): PolarityRegulationLead {
  if (negativeBand === 'within40' && stageBand === 'normal') return 'maintain';
  if (stageBand === 'deficit') return 'energy';
  if (stageBand === 'excess' && negativeBand !== 'within40') return 'energy';
  if (negativeBand === 'over60' || negativeBand === '51-60') return 'polarity';
  if (negativeBand === '41-50' && stageBand === 'normal') return 'polarity';
  if (stageBand === 'excess') return 'energy';
  return 'polarity';
}

function priorityOrderLabel(lead: PolarityRegulationLead): string {
  if (lead === 'maintain') return '①에너지·부정 모두 유지';
  if (lead === 'energy') return '①9단계(에너지) 조절 → ②부정 말·행동';
  return '①부정 말·행동 → ②9단계(에너지) 유지·조율';
}

/** 부정성 탭 상담·한눈 요약 우선순위 — 클수록 먼저 */
export function polarityPlus243CounselPriorityRank(
  scale: EgoOkScaleScore,
  row: EgogramPolarityRow,
): number {
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const stageBand = plus243StageBand(stage);
  let stageUrgency = 0;
  if (stage <= 2) stageUrgency = 90 + (3 - stage) * 5;
  else if (stage === 3) stageUrgency = 70;
  else if (stage >= 8) stageUrgency = 85 + (stage - 8) * 5;
  else if (stage === 7) stageUrgency = 55;
  const negUrgency = row.negativePct * 2 + (row.band === 'over60' ? 80 : row.band === '51-60' ? 50 : row.band === '41-50' ? 20 : 0);
  if (stageBand !== 'normal' && row.band !== 'within40') return stageUrgency + negUrgency + 30;
  return negUrgency + stageUrgency;
}

export function buildPolarityPlus243RegulationPlan(
  scale: EgoOkScaleScore,
  row: EgogramPolarityRow,
): PolarityPlus243RegulationPlan {
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const stageBand = plus243StageBand(stage);
  const band = row.band;
  const lead = resolveRegulationLead(stageBand, band);
  const energy = energyRegulationPhrase(stage, stageBand);
  const polarity = polarityRegulationPhrase(band, row.negativePct);
  const order = priorityOrderLabel(lead);
  const bandParen = plus243BandParenLabel(stage);
  const stageTag = bandParen ? `${row.id} ${stage}단계·${bandParen}` : `${row.id} ${stage}단계·권장`;
  const combinedLine = polaritySelfHelpDaPolish(
    `${stageTag}, 부정 ${row.negativePct}% — ${order}`,
  );
  return {
    scaleId: scale.id,
    stage,
    stageBand,
    negativeBand: band,
    negativePct: row.negativePct,
    lead,
    priorityOrderLabel: order,
    energyRegulation: energy,
    polarityRegulation: polarity,
    combinedLine,
    priorityRank: polarityPlus243CounselPriorityRank(scale, row),
  };
}

export function formatPolarityPlus243GlancePriorityChain(
  rows: EgogramPolarityRow[],
  scaleById: Record<EgoScaleId, EgoOkScaleScore>,
): string {
  const ranked = rows
    .filter((row) => {
      const scale = scaleById[row.id];
      if (!scale) return row.band !== 'within40';
      const stage = rawScoreToPlus243Tier(scale.raw).stage;
      return row.band !== 'within40' || !isPlus243RecommendedStage(stage);
    })
    .map((row) => ({
      row,
      plan: buildPolarityPlus243RegulationPlan(scaleById[row.id]!, row),
    }))
    .sort((a, b) => b.plan.priorityRank - a.plan.priorityRank);

  if (!ranked.length) return '';
  return ranked
    .slice(0, 3)
    .map(({ row, plan }) => {
      const paren = plus243BandParenLabel(plan.stage);
      const stageBit = paren ? `${plan.stage}단계·${paren}` : `${plan.stage}단계`;
      return `${row.id}(${stageBit}→부정${row.negativePct}%)`;
    })
    .join(' → ');
}

/** 상담 포인트 본문 — 1~2문장 (부정 41%↑ 또는 9단계 권장 밖) */
export function buildPolarityPlus243CounselRegulationLines(
  scale: EgoOkScaleScore,
  row: EgogramPolarityRow,
): string[] {
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const need =
    row.band !== 'within40' || !isPlus243RecommendedStage(stage);
  if (!need) return [];

  const plan = buildPolarityPlus243RegulationPlan(scale, row);
  const lines = [
    polaritySelfHelpDaPolish(
      `243+와 부정 %는 따로 읽는다 — ${plan.priorityOrderLabel}.`,
    ),
    polaritySelfHelpDaPolish(`에너지 조절: ${plan.energyRegulation}.`),
    polaritySelfHelpDaPolish(`부정성 조절: ${plan.polarityRegulation}.`),
  ];
  if (row.band === 'within40' && !isPlus243RecommendedStage(stage)) {
    return lines.slice(0, 2);
  }
  return lines;
}

/** 메트릭 카드 한 줄 — 9단계·우선순위 요약 */
export function formatPolarityCounselMetricRegulationClause(
  scale: EgoOkScaleScore,
  row: EgogramPolarityRow,
): string {
  if (row.band === 'within40' && isPlus243RecommendedStage(rawScoreToPlus243Tier(scale.raw).stage)) {
    return '';
  }
  const plan = buildPolarityPlus243RegulationPlan(scale, row);
  return polaritySelfHelpDaPolish(
    `243+ ${plan.stage}단계와 짝지어 ${plan.priorityOrderLabel}로 본다.`,
  );
}
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramContourSummary } from '@/lib/egoOkEgogramContour';
import { buildEgogramPolarityRows, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import {
  buildCounselorPairAndAdultGuidance,
  getManualNineStageBlock,
} from '@/lib/egogramManualNineStage';
import type { Plus243ScaleEntry } from '@/lib/egogram243Plus';
import {
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const TRAIT_POLARITY_GAP_PCT = 8;

export type TraitScaleIntegratedNarrative = {
  body: string;
};

function traitEnergyLikelihoodLine(scaleId: EgoScaleId, stage: Plus243Stage, tierLabel: string): string {
  const band = plus243StageBand(stage);
  const bandKo = plus243StageBandLabel(band);
  if (band === 'excess') {
    return `${scaleId}는 ${stage}단계(${tierLabel})로 에너지가 많은 편(${bandKo})이라, 이 자아의 특성이 일상에서 강하게 드러날 가능성이 큽니다. 긍정·부정 응답과 관계없이 ${scaleId} 에너지 자체가 먼저 체감되기 쉽습니다.`;
  }
  if (band === 'deficit') {
    return `${scaleId}는 ${stage}단계(${tierLabel})로 에너지가 적은 편(${bandKo})이라, 이 기능이 잘 쓰이지 않거나 다른 자아에 가려질 수 있습니다.`;
  }
  return `${scaleId}는 ${stage}단계(${tierLabel})로 비교적 권장에 가까운 에너지(${bandKo}) 구간입니다.`;
}

/** 243+ 단계(에너지)와 긍·부정 %에 따라 실제로 드러날 수 있는 면을 한 문단으로 씁니다. */
export function buildTraitScaleIntegratedNarrative(
  scale: EgoOkScaleScore,
  trait: string,
  manualStrength: string,
  manualCaution: string,
  polarityRow: EgogramPolarityRow,
): TraitScaleIntegratedNarrative {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const polStrength = polarityRow.strengths.filter(Boolean).slice(0, 2).join(' ');
  const polCaution = polarityRow.cautions.filter(Boolean).slice(0, 2).join(' ');
  const remedy = polarityRow.remedies[0]?.trim() ?? '';

  const positiveUse = manualStrength || polStrength;
  const negativeUse = manualCaution || polCaution;
  const positiveClause = positiveUse ? `긍정적으로 사용할 때는 ${positiveUse}` : '';
  const negativeClause = negativeUse ? `부정적으로 사용할 경우에는 ${negativeUse}` : '';

  const energyLine = traitEnergyLikelihoodLine(scale.id, tier.stage, tier.label);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;

  let polarityLead: string;
  if (balanced) {
    polarityLead = `긍정 ${posPct}%·부정 ${negPct}%로 비슷한 편이라, ${scale.id}를 긍정적으로 쓰는 모습과 부정적으로 쓰는 모습이 모두 나타날 수 있습니다.`;
  } else if (posPct > negPct) {
    polarityLead = `긍정 ${posPct}%·부정 ${negPct}%로 긍정 응답이 더 많아, 긍정적 사용 패턴이 상대적으로 자주 보일 수 있습니다.`;
  } else {
    polarityLead = `긍정 ${posPct}%·부정 ${negPct}%로 부정 응답이 더 많아, 부정적 사용 패턴을 먼저 짚어보는 것이 도움이 됩니다.`;
  }

  const parts = [energyLine, trait, polarityLead];
  if (balanced) {
    if (positiveClause) parts.push(positiveClause);
    if (negativeClause) parts.push(negativeClause);
  } else if (posPct > negPct) {
    if (positiveClause) parts.push(positiveClause);
    if (negativeClause) parts.push(`한편 ${negativeClause}`);
  } else {
    if (negativeClause) parts.push(negativeClause);
    if (remedy) parts.push(`상담·일상에서는 ${remedy}`);
    if (positiveClause) parts.push(`그래도 ${positiveClause}`);
  }

  return { body: parts.filter(Boolean).join(' ') };
}

function buildTraitPolaritySynthesis(egogram: EgoOkScaleScore[]): string {
  const rows = buildEgogramPolarityRows(egogram);
  const positiveLean = rows.filter((r) => r.positivePct > r.negativePct + TRAIT_POLARITY_GAP_PCT);
  const negativeLean = rows.filter((r) => r.negativePct > r.positivePct + TRAIT_POLARITY_GAP_PCT);

  const parts: string[] = [];
  if (positiveLean.length) {
    parts.push(
      `긍정 응답이 더 많은 자아: ${positiveLean.map((r) => `${r.id}(긍정 ${r.positivePct}%)`).join(' · ')} — 긍정적으로 사용할 때의 행동을 구체화하는 데 무게를 둡니다.`,
    );
  }
  if (negativeLean.length) {
    parts.push(
      `부정 응답이 더 많은 자아: ${negativeLean.map((r) => `${r.id}(부정 ${r.negativePct}%)`).join(' · ')} — 부정적으로 사용할 경우의 패턴을 먼저 다루고, 243+ 단계·곡선·인생태도와 함께 보면 전체 윤곽이 선명해집니다.`,
    );
  }
  if (!parts.length) {
    parts.push(
      '다섯 자아 모두 긍정·부정 비율이 비슷하면, 각 자아의 243+ 단계(에너지)만큼 특성이 실리기 쉬우므로 긍정적·부정적 사용 양쪽을 함께 상담하는 것이 좋습니다.',
    );
  }
  return parts.join(' ');
}

export function formatEnergyLineWith243Plus(
  peakEgograms: EgoOkScaleScore[],
  lowEgograms: EgoOkScaleScore[],
): string {
  return `가장 높은 쪽 ${peakEgograms.map((s) => `${s.id} ${EGO_ENERGY_DISPLAY_NAMES[s.id]}`).join(' · ')}, 상대적으로 낮은 쪽 ${lowEgograms.map((s) => `${s.id} ${EGO_ENERGY_DISPLAY_NAMES[s.id]}`).join(' · ')}`;
}

export type IntegratedTraitSection = {
  contour: string;
  scaleBlocks: {
    id: string;
    title: string;
    trait: string;
    strength: string;
    caution: string;
    narrative: TraitScaleIntegratedNarrative;
    raw: number;
    plusEntry: Plus243ScaleEntry;
  }[];
  dynamics: string[];
  composite: string;
};

export function buildIntegratedTraitSections(report: EgoOkReport): IntegratedTraitSection {
  const polarityById = Object.fromEntries(
    buildEgogramPolarityRows(report.egogram).map((r) => [r.id, r]),
  ) as Record<EgoScaleId, EgogramPolarityRow>;

  const scaleBlocks = report.egogram.map((s) => {
    const tier = rawScoreToPlus243Tier(s.raw);
    const block = getManualNineStageBlock(s.id, tier.stage);
    const name = EGO_ENERGY_DISPLAY_NAMES[s.id];
    const strength = block.strengths.filter(Boolean).slice(0, 2).join(' ');
    const caution = block.cautions.filter(Boolean).slice(0, 2).join(' ');
    const polarityRow = polarityById[s.id];
    return {
      id: s.id,
      title: `${s.id} · ${name}`,
      trait: block.trait,
      strength,
      caution,
      narrative: buildTraitScaleIntegratedNarrative(
        s,
        block.trait,
        strength,
        caution,
        polarityRow,
      ),
      raw: s.raw,
      plusEntry: report.pattern243Plus.byScale[s.id],
    };
  });

  const pairLines = buildCounselorPairAndAdultGuidance(report.egogram).slice(0, 4);

  const composite = [
    buildEgogramContourSummary(report.egogram),
    `오케이그램 인생태도 「${report.lifePosition.kind}」 — ${report.lifePosition.summary}`,
    buildTraitPolaritySynthesis(report.egogram),
    '에너지는 한곳에 과몰입되거나 잠시 쉬는 상태일 수 있으며, 이는 고치려는 결함이라기보다 재배치·조율의 대상으로 이해하는 것이 도움이 됩니다.',
  ].join(' ');

  return {
    contour: buildEgogramContourSummary(report.egogram),
    scaleBlocks,
    dynamics: pairLines,
    composite,
  };
}

/** @deprecated 텍스트-only — UI는 buildIntegratedTraitSections 사용 */
export function buildIntegratedEgogramTraitSummary(report: EgoOkReport): string {
  const sec = buildIntegratedTraitSections(report);
  const scales = sec.scaleBlocks
    .map((b) => `${b.title}: ${b.narrative.body}`)
    .join('\n');
  return [sec.contour, scales, sec.composite, ...sec.dynamics].join('\n\n');
}

import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramContourSummary } from '@/lib/egoOkEgogramContour';
import { buildEgogramPolarityRows, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import {
  buildCounselorPairAndAdultGuidance,
  getManualNineStageBlock,
} from '@/lib/egogramManualNineStage';
import type { Plus243ScaleEntry } from '@/lib/egogram243Plus';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const TRAIT_POLARITY_GAP_PCT = 8;

export type TraitScalePolarityEmphasis = 'positive' | 'negative' | 'balanced';

export type TraitScaleIntegratedNarrative = {
  emphasis: TraitScalePolarityEmphasis;
  leadLabel: string;
  body: string;
};

/** 긍·부정 %와 9단계 특성·강점·주의를 한 흐름으로 합칩니다. */
export function buildTraitScaleIntegratedNarrative(
  scale: EgoOkScaleScore,
  trait: string,
  manualStrength: string,
  manualCaution: string,
  polarityRow: EgogramPolarityRow,
): TraitScaleIntegratedNarrative {
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const poleLead = `긍정 ${posPct}%·부정 ${negPct}%`;
  const polStrength = polarityRow.strengths.filter(Boolean).slice(0, 2).join(' ');
  const polCaution = polarityRow.cautions.filter(Boolean).slice(0, 2).join(' ');
  const remedy = polarityRow.remedies[0]?.trim() ?? '';

  if (posPct > negPct + TRAIT_POLARITY_GAP_PCT) {
    const strengthPart = manualStrength || polStrength;
    const lightCaution = manualCaution || polCaution;
    return {
      emphasis: 'positive',
      leadLabel: '잘 쓰일 때 중심',
      body: [
        `${poleLead}로 ${scale.id}의 건설적·밝은 면이 상대적으로 두드러집니다.`,
        trait,
        strengthPart ? `이 에너지는 ${strengthPart}` : '',
        lightCaution ? `다만 과용·무시하지 않도록 ${lightCaution}` : '',
      ]
        .filter(Boolean)
        .join(' '),
    };
  }

  if (negPct > posPct + TRAIT_POLARITY_GAP_PCT) {
    const cautionPart = manualCaution || polCaution;
    const balancePart = manualStrength || polStrength;
    return {
      emphasis: 'negative',
      leadLabel: '주의할 때 중심',
      body: [
        `${poleLead}로 ${scale.id}의 주의·제약·비판 쪽 자아상이 상대적으로 강합니다.`,
        trait,
        cautionPart ? `우선 살펴볼 점: ${cautionPart}` : '',
        remedy ? `상담·일상에서는 ${remedy}` : '',
        balancePart ? `함께 키울 건설적 면은 ${balancePart}` : '',
      ]
        .filter(Boolean)
        .join(' '),
    };
  }

  return {
    emphasis: 'balanced',
    leadLabel: '균형적으로 보기',
    body: [
      `${poleLead}로 극성 차이가 크지 않습니다.`,
      trait,
      manualStrength ? `잘 쓰일 때 ${manualStrength}` : polStrength ? `강점으로 ${polStrength}` : '',
      manualCaution ? `주의할 때 ${manualCaution}` : polCaution ? `주의할 때 ${polCaution}` : '',
    ]
      .filter(Boolean)
      .join(' '),
  };
}

function buildTraitPolaritySynthesis(egogram: EgoOkScaleScore[]): string {
  const rows = buildEgogramPolarityRows(egogram);
  const positiveLean = rows.filter((r) => r.positivePct > r.negativePct + TRAIT_POLARITY_GAP_PCT);
  const negativeLean = rows.filter((r) => r.negativePct > r.positivePct + TRAIT_POLARITY_GAP_PCT);

  const parts: string[] = [];
  if (positiveLean.length) {
    parts.push(
      `건설적 응답이 두드러진 자아: ${positiveLean.map((r) => `${r.id}(${r.positivePct}%)`).join(' · ')} — 상담에서 강점을 구체 행동으로 확장하는 데 무게를 둡니다.`,
    );
  }
  if (negativeLean.length) {
    parts.push(
      `부정 응답이 상대적으로 큰 자아: ${negativeLean.map((r) => `${r.id}(부정 ${r.negativePct}%)`).join(' · ')} — 주의·대책을 먼저 다루고, 곡선 형태·인생태도와 함께 보면 전체 성격 윤곽이 선명해집니다.`,
    );
  }
  if (!parts.length) {
    parts.push(
      '다섯 자아 모두 긍정·부정 비율이 비슷한 편이므로, 243+ 단계와 곡선 형태·인생태도를 함께 읽으며 양면을 균형 있게 상담하는 것이 좋습니다.',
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

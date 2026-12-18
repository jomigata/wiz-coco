import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramContourSummary } from '@/lib/egoOkEgogramContour';
import { buildEgogramPolarityRows, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import {
  buildCounselorPairAndAdultGuidance,
  getManualNineStageBlock,
} from '@/lib/egogramManualNineStage';
import type { Plus243ScaleEntry } from '@/lib/egogram243Plus';
import { plus243StageBand, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const TRAIT_POLARITY_GAP_PCT = 8;

export type TraitScaleIntegratedNarrative = {
  body: string;
};

const TRAIT_COUNSEL_LINE =
  /필요합니다|연습|권합니다|조절|상담|대책|낮춤|키우|목표|점검|과제|확인하고|논의합니다/;

/** 매뉴얼 trait에서 단계 조절·대책 문장만 제거 — 관찰 가능한 특성만 남김 */
export function traitObservationOnly(trait: string): string {
  let t = trait.trim();
  t = t.replace(/[,，]?\s*6단계 방향으로 강도를 낮춤이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*(?:따라|이므로|므로)\s*6단계.+$/, '');
  t = t.replace(/[,，]?\s*니\s*강도 조절이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*니\s*균형을 봅니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*므로\s*$/, '');
  return t.trim();
}

function observationalTraitLines(lines: string[]): string {
  return lines
    .map((l) => l.trim())
    .filter((l) => l && !TRAIT_COUNSEL_LINE.test(l))
    .slice(0, 2)
    .join(' ');
}

/** 검사 수치·단계·긍·부정 %만으로 나타날 수 있는 특성을 서술합니다 (대책·조언 없음). */
export function buildTraitScaleIntegratedNarrative(
  scale: EgoOkScaleScore,
  trait: string,
  strengthLines: string[],
  cautionLines: string[],
  polarityRow: EgogramPolarityRow,
): TraitScaleIntegratedNarrative {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const band = plus243StageBand(tier.stage);
  const name = EGO_ENERGY_DISPLAY_NAMES[scale.id];
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;

  const inspect = `이번 검사 ${scale.id}(${name})는 ${tier.stage}단계 ${tier.label}, 합 ${scale.raw}점이며 긍정 ${posPct}%·부정 ${negPct}%입니다.`;

  let energyManifest: string;
  if (band === 'deficit') {
    energyManifest = `에너지가 낮아 이 자아 특성은 긍정·부정 비율과 관계없이 겉으로 잘 드러나지 않거나 약하게 보일 수 있습니다.`;
  } else if (band === 'excess') {
    energyManifest = `에너지가 높아 ${scale.id} 특성이 일상에서 뚜렷하게 나타날 가능성이 큽니다.`;
  } else {
    energyManifest = `에너지가 중간 구간이라 ${scale.id} 특성이 상황에 맞게 보통 강도로 나타날 수 있습니다.`;
  }

  const coreTrait = traitObservationOnly(trait);
  const positiveTraits = observationalTraitLines([
    ...strengthLines,
    ...polarityRow.strengths,
  ]);
  const negativeTraits = observationalTraitLines(cautionLines);

  const parts = [inspect, energyManifest];
  if (coreTrait) parts.push(coreTrait);

  if (band === 'deficit') {
    return { body: parts.join(' ') };
  }

  if (balanced) {
    parts.push(
      `긍정·부정 비율이 비슷해 ${scale.id} 특성이 긍정·부정 양쪽으로 모두 나타날 수 있습니다.`,
    );
    if (positiveTraits) {
      parts.push(`긍정적으로 사용할 때 나타나기 쉬운 면은 ${positiveTraits}`);
    }
    if (negativeTraits) {
      parts.push(`부정적으로 사용할 경우 나타나기 쉬운 면은 ${negativeTraits}`);
    }
  } else if (posPct > negPct) {
    parts.push(`긍정 ${posPct}%가 부정 ${negPct}%보다 높아, ${scale.id} 특성은 긍정적으로 나타날 가능성이 큽니다.`);
    if (positiveTraits) {
      parts.push(`긍정적으로 사용할 때 ${positiveTraits}`);
    }
    if (negativeTraits) {
      parts.push(`부정적으로 사용할 경우에는 ${negativeTraits}`);
    }
  } else {
    parts.push(`부정 ${negPct}%가 긍정 ${posPct}%보다 높아, ${scale.id} 특성은 부정적으로 나타날 가능성이 큽니다.`);
    if (negativeTraits) {
      parts.push(`부정적으로 사용할 경우 ${negativeTraits}`);
    }
    if (positiveTraits) {
      parts.push(`긍정적으로 사용할 때는 ${positiveTraits}`);
    }
  }

  return { body: parts.join(' ') };
}

function buildTraitPolaritySynthesis(egogram: EgoOkScaleScore[]): string {
  const rows = buildEgogramPolarityRows(egogram);
  const positiveLean = rows.filter((r) => r.positivePct > r.negativePct + TRAIT_POLARITY_GAP_PCT);
  const negativeLean = rows.filter((r) => r.negativePct > r.positivePct + TRAIT_POLARITY_GAP_PCT);

  const parts: string[] = [];
  if (positiveLean.length) {
    parts.push(
      `긍정 진술 비율이 더 높은 자아: ${positiveLean.map((r) => `${r.id}(긍정 ${r.positivePct}%)`).join(' · ')} — 위 자아는 긍정적으로 나타나는 특성 묘사가 검사 결과와 잘 맞습니다.`,
    );
  }
  if (negativeLean.length) {
    parts.push(
      `부정 진술 비율이 더 높은 자아: ${negativeLean.map((r) => `${r.id}(부정 ${r.negativePct}%)`).join(' · ')} — 위 자아는 부정적으로 나타나는 특성 묘사가 두드러집니다.`,
    );
  }
  if (!parts.length) {
    parts.push(
      '다섯 자아 모두 긍정·부정 비율이 비슷하면, 각 자아의 243+ 단계(에너지)에 따라 특성이 실리는 강도가 달라지고 긍·부정 양쪽 묘사가 함께 적용될 수 있습니다.',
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
    const strengthLines = block.strengths.filter(Boolean);
    const cautionLines = block.cautions.filter(Boolean);
    const polarityRow = polarityById[s.id];
    return {
      id: s.id,
      title: `${s.id} · ${name}`,
      trait: block.trait,
      strength: strengthLines.slice(0, 2).join(' '),
      caution: cautionLines.slice(0, 2).join(' '),
      narrative: buildTraitScaleIntegratedNarrative(
        s,
        block.trait,
        strengthLines,
        cautionLines,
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

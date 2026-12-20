/**
 * 44형 자료 특성 문장 × 실제 검사 에너지(권장·결핍·과잉) 조정
 */
import { EGO_SCALE_PATTERN_ORDER, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { isDeficitStage, isExcessStage } from '@/lib/egogramManualNineStage';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export type ScaleEnergyBand = 'deficit' | 'recommended' | 'excess';

export function scaleEnergyBands(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, ScaleEnergyBand> {
  const out = {} as Record<EgoScaleId, ScaleEnergyBand>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    const stage = rawScoreToPlus243Tier(raw).stage;
    if (isDeficitStage(stage)) out[id] = 'deficit';
    else if (isExcessStage(stage)) out[id] = 'excess';
    else out[id] = 'recommended';
  }
  return out;
}

function bandCounts(bands: Record<EgoScaleId, ScaleEnergyBand>) {
  const vals = EGO_SCALE_PATTERN_ORDER.map((id) => bands[id]);
  return {
    deficit: vals.filter((b) => b === 'deficit').length,
    recommended: vals.filter((b) => b === 'recommended').length,
    excess: vals.filter((b) => b === 'excess').length,
  };
}

/** 자료상 결핍·극저 표현 ↔ 권장·과잉일 때 바꿀 문장 조각 */
const SCALE_TRAIT_BY_BAND: Record<
  EgoScaleId,
  { deficit: string; relative: string; excessVsDeficitForm: string }
> = {
  CP: {
    deficit: '책임감(CP)이 거의 없으며',
    relative: '책임감(CP)이 다른 축보다 약한 편이며',
    excessVsDeficitForm: '책임감(CP)은 형태 이름과 달리 권장보다 높아 통제·비판이 앞설 수 있으며',
  },
  NP: {
    deficit: '다른사람에 대한 정(NP)이 없고',
    relative: '다른사람에 대한 정(NP)이 상대적으로 낮은 편이고',
    excessVsDeficitForm: '돌봄·배려(NP)는 형태 이름과 달리 권장보다 높게 나올 수 있고',
  },
  A: {
    deficit: '이성적이거나 지성적(A)이지도 않고',
    relative: '이성적이거나 지성적(A)인 면이 형태 이름만큼 두드러지지는 않고',
    excessVsDeficitForm: '이성·판단(A)은 형태 이름과 달리 권장보다 높아 머리가 앞설 수 있고',
  },
  FC: {
    deficit: '감정이나 표현(FC)이 전혀 없으면서',
    relative: '감정이나 표현(FC)이 다른 축보다 낮은 편이며',
    excessVsDeficitForm: '감정·표현(FC)은 형태 이름과 달리 권장 이상으로 나와 즉흥·표현이 튈 수 있고',
  },
  AC: {
    deficit: '고집(AC)까지 있는',
    relative: '순응·맞춤(AC)이 상대적으로 약한 편이고',
    excessVsDeficitForm: '순응·협조(AC)는 형태 이름과 달리 권장보다 높게 맞추는 편일 수 있고',
  },
};

function softenDeficitWording(body: string): string {
  return body
    .replace(/거의 없/g, '다른 축 대비 약하게 느껴질 수 있')
    .replace(/전혀 없/g, '두드러지지 않을 수 있')
    .replace(/아주 높은/g, '살아 있는')
    .replace(/아주 부족/g, '상대적으로 약한')
    .replace(/좋은점이 거의 없는/g, '형태 이름의 그림이 전부라고 보기는 어려운');
}

function rebuildPrimitiveStyleClauses(bands: Record<EgoScaleId, ScaleEnergyBand>): string | null {
  const order: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];
  const parts: string[] = [];
  for (const id of order) {
    const pack = SCALE_TRAIT_BY_BAND[id];
    const band = bands[id];
    if (band === 'deficit') parts.push(pack.deficit);
    else if (band === 'recommended') parts.push(pack.relative);
    else parts.push(pack.excessVsDeficitForm);
  }
  if (!parts.length) return null;
  const tail =
    bandCounts(bands).recommended >= 3
      ? '형태 이름과 실제 에너지 사이에 차이가 있는 타입이다.'
      : '좋은점이 거의 없는 타입이다.';
  return `${parts.join(' ')} ${tail}`;
}

function bodyMentionsAllPrimitiveScales(body: string): boolean {
  return (['CP', 'NP', 'A', 'FC', 'AC'] as const).every((id) => body.includes(`(${id})`));
}

/** canonical 「형」은 … 한 문단을 검사 에너지에 맞게 다듬음 */
export function adjustPattern44TraitNarrativeForEgogram(
  narrativeLine: string,
  formDisplayName: string,
  egogram: readonly EgoOkScaleScore[],
): string {
  const bands = scaleEnergyBands(egogram);
  const counts = bandCounts(bands);
  const bodyMatch = /^「[^」]+」은\s*(.+)$/.exec(narrativeLine.trim());
  const body = bodyMatch?.[1]?.trim() ?? narrativeLine;

  if (counts.deficit === 5) {
    return narrativeLine;
  }

  if (bodyMentionsAllPrimitiveScales(body)) {
    const rebuilt = rebuildPrimitiveStyleClauses(bands);
    if (rebuilt) {
      const lead =
        counts.recommended === 5
          ? '검사상 다섯 자아가 권장에 있어, '
          : counts.deficit >= 4
            ? '검사상 에너지가 전반적으로 낮아, '
            : '';
      return `「${formDisplayName}」은 ${lead}${rebuilt}`;
    }
  }

  let adjusted = body;

  if (counts.recommended === 5) {
    return `「${formDisplayName}」은 형태 이름상 ${formDisplayName}의 전형적 그림에 가깝지만, 검사상 다섯 자아가 권장에 있어 결핍·과잉만큼 크게 드러나지는 않을 수 있습니다. ${softenDeficitWording(adjusted)}`;
  }

  if (counts.deficit >= 4) {
    return `「${formDisplayName}」은 검사상에도 에너지가 전반적으로 낮아, ${adjusted}`;
  }

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    if (!adjusted.includes(`(${id})`)) continue;
    const pack = SCALE_TRAIT_BY_BAND[id];
    const band = bands[id];
    if (band === 'deficit') continue;
    const from = band === 'recommended' ? pack.deficit : pack.excessVsDeficitForm;
    const to = band === 'recommended' ? pack.relative : pack.excessVsDeficitForm;
    if (adjusted.includes(from)) adjusted = adjusted.replace(from, to);
  }

  if (counts.recommended >= 2 || counts.excess >= 1) {
    const pre =
      counts.excess > 0
        ? '검사상 일부 자아는 형태 이름과 달리 높게 나와, '
        : '검사상 권장에 가까운 자아가 있어, ';
    adjusted = softenDeficitWording(adjusted);
    return `「${formDisplayName}」은 ${pre}${adjusted}`;
  }

  return `「${formDisplayName}」은 ${softenDeficitWording(adjusted)}`;
}
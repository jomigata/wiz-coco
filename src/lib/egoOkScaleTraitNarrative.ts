import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243ScaleEntry,
} from '@/lib/egogram243Plus';
import { buildManualNineStageInsight } from '@/lib/egogramManualNineStage';
import { aggregateScaleCriteria } from '@/lib/egoOkItemScaleCriteria';
import type { EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';

/** 이고 긍·부 5~25 → 243+ 9단계 환산(10~50 척도에 선형 대응) */
export function egoSubscaleRawToPlus243Tier(subRaw: number) {
  const mapped = Math.max(10, Math.min(50, Math.round(subRaw) * 2));
  return rawScoreToPlus243Tier(mapped);
}

const PATTERN_INDEX: Record<EgoScaleId, number> = {
  CP: 0,
  NP: 1,
  A: 2,
  FC: 3,
  AC: 4,
};

function pushUnique(lines: string[], seen: Set<string>, line: string) {
  const t = line.trim();
  if (!t || seen.has(t)) return;
  seen.add(t);
  lines.push(t);
}

export function buildEgoScaleTraitBullets(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  patternCode: string,
  posItemNos: number[],
  negItemNos: number[],
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const patternChar = patternCode[PATTERN_INDEX[scaleId]] ?? entry.pattern243Letter;
  const band = plus243StageBand(entry.tier.stage);

  pushUnique(
    lines,
    seen,
    `243 패턴 ${patternChar}구간 — ${scaleId}(${name})은 검사 유형 ${patternCode}에서 「${patternChar}」에 해당합니다.`,
  );
  pushUnique(
    lines,
    seen,
    `243+ ${entry.tier.stage}단계 · 에너지 ${plus243StageBandLabel(band)}(척도 합 ${scale.raw}점 기준).`,
  );

  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const posPct = Math.round((pos / 25) * 100);
  const negPct = Math.round((neg / 25) * 100);
  if (posPct > negPct + 8) {
    pushUnique(lines, seen, `긍정 응답이 부정보다 두드러져 ${scaleId}의 밝은·건설적 면이 상대적으로 강합니다.`);
  } else if (negPct > posPct + 8) {
    pushUnique(lines, seen, `부정 응답이 긍정보다 높아 ${scaleId}에서 주의·비판·제약 쪽 자아상이 상대적으로 강합니다.`);
  } else {
    pushUnique(lines, seen, `긍정·부정이 비슷한 편이라 ${scaleId} 에너지의 양면을 함께 살펴볼 필요가 있습니다.`);
  }

  const manualRole = band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak';
  const manual = buildManualNineStageInsight(scaleId, scale.raw, manualRole);
  pushUnique(lines, seen, manual.trait);
  if (manual.strengths[0]) pushUnique(lines, seen, `강점: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(lines, seen, `주의: ${manual.cautions[0]}`);

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  for (const line of [...posCrit.criteriaLines.slice(0, 2), ...negCrit.criteriaLines.slice(0, 2)]) {
    pushUnique(lines, seen, line);
  }
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(lines, seen, `활용: ${tip}`);

  return lines.slice(0, 8);
}

export function buildOkPairTraitBullets(
  polePositive: { id: OkScaleId; raw: number; label: string },
  poleNegative: { id: OkScaleId; raw: number; label: string },
  posItemNos: number[],
  negItemNos: number[],
  axisLabel: string,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const plusTier = rawScoreToPlus243Tier(polePositive.raw);
  const minusTier = rawScoreToPlus243Tier(poleNegative.raw);

  pushUnique(
    lines,
    seen,
    `${axisLabel} — ${polePositive.id} ${plusTier.stage}단계 / ${poleNegative.id} ${minusTier.stage}단계 (243+ 9단계).`,
  );

  const diff = polePositive.raw - poleNegative.raw;
  if (diff >= 7) {
    pushUnique(lines, seen, `${polePositive.label} 쪽이 ${poleNegative.label}보다 뚜렷해 타인·자기에 대한 긍정적 태도가 우세합니다.`);
  } else if (diff <= -7) {
    pushUnique(lines, seen, `${poleNegative.label} 쪽이 더 높아 불안·회피·자기비하 등 부정 극성이 상대적으로 강합니다.`);
  } else {
    pushUnique(lines, seen, `${axisLabel} 양극이 고르거나 엇비슷해 상황에 따라 태도가 달라질 여지가 큽니다.`);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  for (const line of [...posCrit.criteriaLines.slice(0, 2), ...negCrit.criteriaLines.slice(0, 2)]) {
    pushUnique(lines, seen, line);
  }
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(lines, seen, `활용: ${tip}`);

  return lines.slice(0, 7);
}

export function scaleDisplayMiddle(scaleId: EgoScaleId): string {
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  return `${scaleId} · ${name}`;
}

export { EGO_SCALE_PATTERN_ORDER };
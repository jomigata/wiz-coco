import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  formatCurrentStageLeadIn,
  plus243StageBand,
  plus243StageBandLabel,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Plus243ScaleEntry,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import { buildManualNineStageInsight, buildPlus243StageGuidance } from '@/lib/egogramManualNineStage';
import { aggregateScaleCriteria } from '@/lib/egoOkItemScaleCriteria';
import type { EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';

/** 이고 긍·부 5~25 → 243+ 9단계 환산(10~50 척도에 선형 대응) */
export function egoSubscaleRawToPlus243Tier(subRaw: number) {
  const mapped = Math.max(10, Math.min(50, Math.round(subRaw) * 2));
  return rawScoreToPlus243Tier(mapped);
}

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
  posItemNos: number[],
  negItemNos: number[],
  posTier: Plus243Tier,
  negTier: Plus243Tier,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const band = plus243StageBand(entry.tier.stage);

  pushUnique(
    lines,
    seen,
    `이번 검사 — ${scaleId}(${name}): 243+ 합 ${entry.tier.label} · ${entry.tier.stage}단계 · 척도 합 ${scale.raw}점.`,
  );
  pushUnique(
    lines,
    seen,
    `긍정 ${plus243TierToAscii(posTier)} · 부정 ${plus243TierToAscii(negTier)} · 5단계 ${scale.fiveLevel} · 에너지 ${plus243StageBandLabel(band)}.`,
  );
  pushUnique(lines, seen, formatCurrentStageLeadIn(entry.tier));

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

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage).slice(0, 2)) {
    pushUnique(lines, seen, hint);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  for (const line of [...posCrit.criteriaLines.slice(0, 2), ...negCrit.criteriaLines.slice(0, 2)]) {
    pushUnique(lines, seen, line);
  }
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(lines, seen, `활용: ${tip}`);

  return lines.slice(0, 10);
}

export function buildOkPairTraitBullets(
  polePositive: { id: OkScaleId; raw: number; label: string },
  poleNegative: { id: OkScaleId; raw: number; label: string },
  posItemNos: number[],
  negItemNos: number[],
  axisLabel: string,
  lifePositionKind: string,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const plusTier = rawScoreToPlus243Tier(polePositive.raw);
  const minusTier = rawScoreToPlus243Tier(poleNegative.raw);

  pushUnique(
    lines,
    seen,
    `이번 검사 — ${axisLabel}: ${polePositive.id} ${plusTier.label}(${polePositive.raw}점) · ${poleNegative.id} ${minusTier.label}(${poleNegative.raw}점).`,
  );
  pushUnique(
    lines,
    seen,
    `인생태도 ${lifePositionKind} 맥락에서 ${axisLabel} 양극 차이 ${polePositive.raw - poleNegative.raw >= 0 ? '+' : ''}${polePositive.raw - poleNegative.raw}점.`,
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

  return lines.slice(0, 9);
}

export function scaleDisplayMiddle(scaleId: EgoScaleId): string {
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  return `${scaleId} · ${name}`;
}

/** 척도별 특징 카드 · 개요 — 척도 고유 특성(고정) */
const EGO_SCALE_CHARACTERISTICS: Record<EgoScaleId, readonly string[]> = {
  CP: [
    '교류분석 이고그램의 「비판적 부모」— 가치·규범·책임·원칙을 담당합니다.',
    '스스로와 타인에게 기준을 세우고 질서·통제·도덕적 판단을 하려는 에너지입니다.',
    '긍정(CP+)은 성취·책임·규범, 부정(CP−)은 비판·통제·경직 쪽으로 읽습니다.',
  ],
  NP: [
    '「양육적 부모」— 돌봄·공감·격려·보호·헌신을 담당합니다.',
    '타인을 인정하고 감정적으로 지지하려는 따뜻한 부모 자아입니다.',
    '긍정(NP+)은 배려·원조, 부정(NP−)은 방임·냉정·인정 부족 쪽으로 해석합니다.',
  ],
  A: [
    '「성인 자아」— 이성·합리·판단·계획·사실 수집을 담당합니다.',
    '감정과 충동 사이에서 균형 잡힌 문제 해결을 시도하는 면입니다.',
    '긍정(A+)은 결단·경청·합리, 부정(A−)은 일관성 부족·즉흥 쪽으로 읽습니다.',
  ],
  FC: [
    '「자유로운 아이」— 창의·직감·놀이·자발·감정 표현을 담당합니다.',
    '새로움·즐거움·희노애락을 드러내는 개방적 에너지입니다.',
    '긍정(FC+)은 개방·창조, 부정(FC−)은 억압·폐쇄·충동·무책임 쪽으로 해석합니다.',
  ],
  AC: [
    '「순응하는 아이」— 협조·타협·규칙 준수·타인 기대에 맞춤을 담당합니다.',
    '관계를 유지하려 감정을 억누르거나 맞추려는 「착한 아이」 면입니다.',
    '긍정(AC+)은 협력·경청, 부정(AC−)은 죄책감·자기비하·불안 쪽으로 읽습니다.',
  ],
};

export type EgoScaleOverviewContent = {
  characteristics: string[];
  watchPoints: string[];
};

/** 척도별 특징 탭 · 개요(척도 특성 + 이번 검사 눈여겨볼 포인트) */
export function buildEgoScaleOverviewContent(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  posItemNos: readonly number[],
  negItemNos: readonly number[],
): EgoScaleOverviewContent {
  const characteristics = [...EGO_SCALE_CHARACTERISTICS[scaleId]];
  const watchPoints: string[] = [];
  const seen = new Set<string>();

  const band = plus243StageBand(entry.tier.stage);
  const manualRole = band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak';
  const manual = buildManualNineStageInsight(scaleId, scale.raw, manualRole);

  pushUnique(watchPoints, seen, formatCurrentStageLeadIn(entry.tier));
  pushUnique(
    watchPoints,
    seen,
    `척도 합 ${scale.raw}점 · 243+ ${entry.tier.label}(${entry.tier.stage}단계) · 에너지 ${plus243StageBandLabel(band)}.`,
  );

  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const posPct = Math.round((pos / 25) * 100);
  const negPct = Math.round((neg / 25) * 100);
  if (posPct > negPct + 8) {
    pushUnique(watchPoints, seen, `긍정 응답(${posPct}%)이 부정(${negPct}%)보다 두드러져 건설적·밝은 면을 먼저 살펴보세요.`);
  } else if (negPct > posPct + 8) {
    pushUnique(watchPoints, seen, `부정 응답(${negPct}%)이 긍정(${posPct}%)보다 높아 주의·비판·제약 쪽 자아상을 점검해 보세요.`);
  } else {
    pushUnique(watchPoints, seen, `긍정·부정이 비슷해(${posPct}% / ${negPct}%) 양면을 함께 다루는 것이 좋습니다.`);
  }

  pushUnique(watchPoints, seen, manual.trait);
  if (manual.strengths[0]) pushUnique(watchPoints, seen, `강점: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(watchPoints, seen, `주의: ${manual.cautions[0]}`);

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage).slice(0, 1)) {
    pushUnique(watchPoints, seen, hint);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(watchPoints, seen, `활용: ${tip}`);

  return { characteristics, watchPoints: watchPoints.slice(0, 6) };
}

export { EGO_SCALE_PATTERN_ORDER };
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import { normalizeEgoOkGender } from '@/lib/egoOkScoring';
import {
  formatCurrentStageLeadIn,
  isPlus243RecommendedStage,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Pattern243Plus,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { egogramContourBrief } from '@/lib/egoOkEgogramContour';
import {
  bothDeficitRaisePriorityLine,
  buildPlus243StageGuidance,
  getManualNineStageBlock,
  isDeficitStage,
  isExcessStage,
  isUrgentRaiseStage,
  mayUseExcessWording,
  stagesFromEgogram,
} from '@/lib/egogramManualNineStage';

const SCALE_ORDER: EgoOkScaleScore['id'][] = ['CP', 'NP', 'A', 'FC', 'AC'];

const SECTION_LABELS: Record<string, string> = {
  '1': 'CP (비판적 부모)',
  '2': 'NP (양육적 부모)',
  '3': '성인 자아 (A)',
  '4': 'FC (자유로운 아이)',
  '5': 'AC (순응하는 아이)',
  '6': '243+ 패턴 종합 평가',
};

function pickTiedExtremeScales(scales: EgoOkScaleScore[], mode: 'max' | 'min'): EgoOkScaleScore[] {
  if (!scales.length) return [];
  const value = mode === 'max' ? Math.max(...scales.map((s) => s.raw)) : Math.min(...scales.map((s) => s.raw));
  return SCALE_ORDER.flatMap((id) => {
    const s = scales.find((x) => x.id === id);
    return s && s.raw === value ? [s] : [];
  });
}

function formatExtremeGroup(scales: EgoOkScaleScore[]): string {
  const stage = rawScoreToPlus243Tier(scales[0]!.raw).stage;
  const ids = scales.map((s) => s.id).join(' · ');
  const codes = Array.from(new Set(scales.map((s) => plus243TierToAscii(rawScoreToPlus243Tier(s.raw))))).join('/');
  return `${ids} (현재 ${stage}단계, ${codes})`;
}

function formatGuidanceBlock(
  title: string,
  scales: EgoOkScaleScore[],
  egogram: EgoOkScaleScore[],
): string {
  const stages = stagesFromEgogram(egogram);
  const body = scales
    .flatMap((s) => buildPlus243StageGuidance(s.id, rawScoreToPlus243Tier(s.raw).stage, stages))
    .join('\n');
  return body ? `${title}\n${body}` : '';
}

function stageOf(scale: EgoOkScaleScore): Plus243Stage {
  return rawScoreToPlus243Tier(scale.raw).stage;
}

/**
 * 조절 방향 문안.
 * - 5단계 이하: 「과잉」 뉘앙스 금지
 * - 1~2단계: 급선무는 한 단계씩 키우기 (유지·낮추기 우선 금지)
 */
function simpleBalanceHint(
  highs: EgoOkScaleScore[],
  lows: EgoOkScaleScore[],
  aStage: Plus243Stage,
  egogram: EgoOkScaleScore[],
): string {
  const lowIds = lows.map((l) => l.id).join(' · ');
  const highIds = highs.map((h) => h.id).join(' · ');
  const lowStages = lows.map((l) => `${l.id} ${stageOf(l)}단계`).join(', ');
  const highStages = highs.map((h) => `${h.id} ${stageOf(h)}단계`).join(', ');

  const highStageList = highs.map(stageOf);
  const lowStageList = lows.map(stageOf);
  const allStages = egogram.map(stageOf);
  const highsAllUrgent = highStageList.every(isUrgentRaiseStage);
  const lowsUrgent = lowStageList.some(isUrgentRaiseStage);
  const profileUrgent = allStages.every(isUrgentRaiseStage);
  const profileAllDeficit = allStages.every(isDeficitStage);
  const highsAllExcess = highStageList.every(isExcessStage);
  const highsMayUseExcess = highStageList.every(mayUseExcessWording);
  const highsAllDeficit = highStageList.every(isDeficitStage);
  const highsAllRecommended = highStageList.every(isPlus243RecommendedStage);
  const lowsAllRecommended = lowStageList.every(isPlus243RecommendedStage);

  let line = `정리하면, 에너지가 가장 약한 쪽은 ${lowIds}(${lowStages})이고, 가장 강한 쪽은 ${highIds}(${highStages})입니다. `;

  if (profileUrgent || (highsAllUrgent && lowsUrgent)) {
    line +=
      `지금은 전반적으로 에너지가 매우 낮아(1~2단계), 높낮이·과잉 비교보다 ` +
      `${lowIds}${highIds === lowIds ? '' : `와 상대적으로 높은 ${highIds}`} 모두 한 단계씩 키우는 것이 급선무입니다. `;
  } else if (profileAllDeficit || highsAllDeficit) {
    if (!lowsAllRecommended) {
      line += `${lowIds}는 부족 구간이라 한 단계씩 키우는 실천을 우선합니다. `;
    }
    line +=
      `상대적으로 높은 ${highIds}도 아직 부족(1~3단계)이라 「과잉」·낮추기 표현은 쓰지 않고, 함께 한 단계씩 키우는 방향을 봅니다. `;
  } else {
    if (!lowsAllRecommended) {
      line += lowsUrgent
        ? `${lowIds}는 1~2단계로 매우 낮아 급선무로 한 단계씩 키우는 실천을, `
        : `${lowIds}가 부족 쪽이면 한 단계씩 키우는 실천을, `;
    } else {
      line += `${lowIds}가 권장 구간이면 지금 리듬을 유지하고, `;
    }

    if (highsAllExcess && highsMayUseExcess) {
      line += `${highIds}가 과잉(7~9단계)이면 한 단계씩 낮추는 실천을 돕습니다. `;
    } else if (highsAllRecommended) {
      line += `${highIds}가 권장 구간이면 무리하게 더 올리거나 낮추지 않도록 돕습니다. `;
    } else if (highStageList.every((s) => s <= 5)) {
      // 5단계 이하: 과잉 뉘앙스 금지
      line += `${highIds}는 5단계 이하라 과잉으로 보지 않고, 권장(4~6)을 향해 필요하면 한 단계씩만 조율합니다. `;
    } else {
      // 혼합(일부만 7+) — 실제 과잉인 척도만 낮추기
      const excessIds = highs.filter((h) => mayUseExcessWording(stageOf(h))).map((h) => h.id);
      const otherIds = highs.filter((h) => !mayUseExcessWording(stageOf(h))).map((h) => h.id);
      if (excessIds.length) {
        line += `${excessIds.join(' · ')}가 과잉(7~9단계)이면 한 단계씩 낮추고`;
        line += otherIds.length
          ? `, ${otherIds.join(' · ')}는 과잉으로 보지 않은 채 단계를 확인합니다. `
          : ` 실천을 돕습니다. `;
      } else {
        line += `${highIds}의 실제 단계를 확인하며 한 단계씩만 조율합니다. `;
      }
    }
  }

  if (isUrgentRaiseStage(aStage) || profileUrgent || profileAllDeficit) {
    line +=
      `성인 자아: A ${aStage}단계(생각·판단)로 「어느 자아 에너지를 먼저 한 단계 키울지」를 말로 정리합니다. ` +
      `지금은 서로 영향을 주고받을 힘이 약하므로, 나머지를 유지 상태로 두기보다 낮은 쪽부터 한 단계씩 키우는 실천을 우선합니다.`;
  } else if (aStage <= 5) {
    line +=
      `성인 자아: A ${aStage}단계(생각·판단)로 「어떤 자아를 먼저 한 단계만 바꿀지」를 말로 정리합니다. ` +
      `부족 쪽은 키우고, 권장 구간에 있는 쪽은 지금 리듬을 유지한 뒤, 변화 이후 다음 조율 대상을 찾아 볼 수 있게 합니다.`;
  } else {
    line +=
      `성인 자아: A ${aStage}단계(생각·판단)로 「어떤 자아를 먼저 한 단계만 바꿀지」를 먼저 말로 정리하고, ` +
      `나머지 자아들은 유지 상태로 두고, 실제 변화 이후 다음 단계의 에너지 자아를 찾아 볼 수 있게 합니다.`;
  }
  return line;
}

function scaleBlock(s: EgoOkScaleScore, stage: Plus243Stage, egogram: EgoOkScaleScore[]): string {
  const tier = rawScoreToPlus243Tier(s.raw);
  const lead = formatCurrentStageLeadIn(tier);
  const guidance = buildPlus243StageGuidance(s.id, stage, stagesFromEgogram(egogram));
  return [lead, ...guidance].join('\n\n');
}

function stageTraitLine(scale: EgoOkScaleScore, stage: Plus243Stage): string {
  const block = getManualNineStageBlock(scale.id, stage);
  if (isPlus243RecommendedStage(stage)) return block.strengths[0] ?? block.trait;
  return block.trait;
}

function pairRelationReading(
  left: EgoOkScaleScore,
  right: EgoOkScaleScore,
  leftStage: Plus243Stage,
  rightStage: Plus243Stage,
  higherLeft: string,
  higherRight: string,
  equal: string,
): string {
  const gap = Math.abs(leftStage - rightStage);
  const leftOut = !isPlus243RecommendedStage(leftStage);
  const rightOut = !isPlus243RecommendedStage(rightStage);
  if (isDeficitStage(leftStage) && isDeficitStage(rightStage)) {
    return `${left.id} ${leftStage}단계 · ${right.id} ${rightStage}단계 — ${bothDeficitRaisePriorityLine(left.id, right.id)}`;
  }
  const relation =
    left.raw === right.raw ? equal : left.raw > right.raw ? higherLeft : higherRight;
  const caution =
    leftOut || rightOut
      ? `${leftOut ? left.id : ''}${leftOut && rightOut ? '·' : ''}${rightOut ? right.id : ''}는 권장 구간 밖이라, 높이 차이가 ${gap}단계이면 낮은 쪽이 영향을 받기 쉽습니다.`
      : gap >= 2
        ? `두 에너지가 모두 권장 구간이어도 차이가 ${gap}단계라, 높은 쪽 특성이 관계에서 더 잘 나타납니다.`
        : '차이가 권장 구간 안의 한 단계라, 서로의 특성은 크게 흔들리지 않습니다.';
  const response =
    leftOut || rightOut
      ? `${leftOut ? `${left.id}는 한 단계만 ${leftStage <= 3 ? '올리고' : '내리고'}, ` : ''}${rightOut ? `${right.id}는 한 단계만 ${rightStage <= 3 ? '올리고' : '내리고'}, ` : ''}다른 쪽은 지금 리듬을 유지합니다.`
      : '두 자아가 모두 권장 구간에 있어 키우거나 줄이는 조절의 의미는 크지 않습니다. 내담자가 특정 특성을 키우거나 줄이고 싶다고 요청하면, 두 자아의 높이를 함께 보고 한 단계 안에서 맞추는 것을 권장합니다.';
  return `${left.id} ${leftStage}단계는 ${stageTraitLine(left, leftStage)} ${right.id} ${rightStage}단계는 ${stageTraitLine(right, rightStage)} ${relation} ${caution} ${response}`;
}

function comprehensive(egogram: EgoOkScaleScore[]): string {
  const cp = egogram.find((s) => s.id === 'CP')!;
  const np = egogram.find((s) => s.id === 'NP')!;
  const fc = egogram.find((s) => s.id === 'FC')!;
  const ac = egogram.find((s) => s.id === 'AC')!;
  const a = egogram.find((s) => s.id === 'A')!;
  const highs = pickTiedExtremeScales(egogram, 'max');
  const lows = pickTiedExtremeScales(egogram, 'min');
  const cpStage = rawScoreToPlus243Tier(cp.raw).stage;
  const npStage = rawScoreToPlus243Tier(np.raw).stage;
  const fcStage = rawScoreToPlus243Tier(fc.raw).stage;
  const acStage = rawScoreToPlus243Tier(ac.raw).stage;
  const aStage = rawScoreToPlus243Tier(a.raw).stage;
  const cpUpNpDown = cp.raw > np.raw;

  const highLine =
    highs.length > 1
      ? `최고 사용 에너지는 ${formatExtremeGroup(highs)}로, 같은 높이입니다.`
      : `최고 사용 에너지는 ${formatExtremeGroup(highs)}입니다.`;
  const lowLine =
    lows.length > 1
      ? `최저 사용 에너지는 ${formatExtremeGroup(lows)}로, 같은 낮이입니다.`
      : `최저 사용 에너지는 ${formatExtremeGroup(lows)}입니다.`;

  const formNote = egogramContourBrief(egogram);
  const allUrgent = [cpStage, npStage, aStage, fcStage, acStage].every(isUrgentRaiseStage);
  const allDeficit = [cpStage, npStage, aStage, fcStage, acStage].every(isDeficitStage);
  const tilt =
    highs.length === 1 && lows.length === 1 && highs[0]!.id === lows[0]!.id
      ? `다섯 척도가 한 줄로 묶여 극단 비교가 어렵습니다. (${formNote})`
      : allUrgent
        ? `다섯 척도가 모두 1~2단계로 에너지가 매우 낮아, 높낮이 비교보다 먼저 한 단계씩 키우는 것이 급선무입니다. (${formNote})`
        : allDeficit
          ? `다섯 척도가 모두 부족(1~3단계)이라 서로 영향을 주고받을 힘이 약합니다. 먼저 각각 한 단계씩 키우는 것이 중요합니다. (${formNote})`
          : `한 성격 안에서 에너지가 ${highs.map((h) => h.id).join('·')} 쪽으로 향하고, ${lows.map((l) => l.id).join('·')}가 상대적으로 약합니다. (${formNote})`;

  const cpNpLine =
    isDeficitStage(cpStage) && isDeficitStage(npStage)
      ? `CP ${cpStage}단계 · NP ${npStage}단계 — ${bothDeficitRaisePriorityLine('CP', 'NP')}`
      : `CP ${cpStage}단계 · NP ${npStage}단계 — ${cpUpNpDown ? 'CP가 NP보다 높아 규칙·비판 쪽이 두드러집니다.' : np.raw > cp.raw ? 'NP가 CP보다 높아 돌봄·지지 쪽이 두드러집니다.' : 'CP와 NP가 같은 높이입니다.'} ${pairRelationReading(cp, np, cpStage, npStage, 'CP가 더 높아 규칙과 책임이 관계에서 먼저 나타납니다.', 'NP가 더 높아 배려와 지지가 관계에서 먼저 나타납니다.', 'CP와 NP가 같아 규칙과 돌봄이 함께 유지됩니다.')}`;
  const fcAcLine =
    isDeficitStage(fcStage) && isDeficitStage(acStage)
      ? `FC ${fcStage}단계 · AC ${acStage}단계 — ${bothDeficitRaisePriorityLine('FC', 'AC')}`
      : `FC ${fcStage}단계 · AC ${acStage}단계 — ${fc.raw > ac.raw ? 'FC(자유·표현)가 AC(배려·순응)보다 높습니다.' : fc.raw < ac.raw ? 'AC(배려·순응)가 FC(자유·표현)보다 높습니다.' : 'FC와 AC가 같은 단계입니다.'} ${pairRelationReading(fc, ac, fcStage, acStage, 'FC가 더 높아 자유와 표현이 관계에서 먼저 나타납니다.', 'AC가 더 높아 배려와 순응이 관계에서 먼저 나타납니다.', 'FC와 AC가 같아 표현과 배려가 함께 유지됩니다.')}`;

  return [
    `${highLine} ${lowLine} ${tilt}`,
    cpNpLine,
    fcAcLine,
    simpleBalanceHint(highs, lows, aStage, egogram),
    formatGuidanceBlock('최고 사용 에너지 안내:', highs, egogram),
    formatGuidanceBlock('최저 사용 에너지 안내:', lows, egogram),
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildPlus243InterpretationSections(
  pattern243Plus: Pattern243Plus,
  egogram: EgoOkScaleScore[],
  genderInput: string | undefined,
): { sectionLabels: Record<string, string>; sections: Record<string, string> } {
  void normalizeEgoOkGender(genderInput);
  void pattern243Plus;
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const sections: Record<string, string> = {};

  const mapScaleToSection: Record<string, string> = { CP: '1', NP: '2', A: '3', FC: '4', AC: '5' };
  for (const id of SCALE_ORDER) {
    const s = byId[id];
    if (!s) continue;
    const stage = rawScoreToPlus243Tier(s.raw).stage;
    sections[mapScaleToSection[id]] = scaleBlock(s, stage, egogram);
  }
  sections['6'] = comprehensive(egogram);

  return { sectionLabels: SECTION_LABELS, sections };
}

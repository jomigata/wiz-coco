/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 한줄 아래 부가 설명 (1~2문장)
 * — 첫 줄에 붙은 형태명을 검사 결과와 대조해, 상대적 vs 실질적 뉘앙스를 덧붙임
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import { isDeficitStage, isExcessStage } from '@/lib/egogramManualNineStage';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_ROLE_KO: Record<EgoScaleId, string> = {
  CP: '책임·원칙',
  NP: '돌봄·배려',
  A: '이성·판단',
  FC: '감정·표현',
  AC: '순응·협조',
};

const PRACTICAL_RAISE: Record<EgoScaleId, string> = {
  CP: '현실적으로는 스스로 정한 작은 규칙부터 세우는 쪽을 먼저 키우면 좋습니다.',
  NP: '현실적으로는 따뜻한 말·돌봄을 의도적으로 한 번 더 하는 쪽이 먼저입니다.',
  A: '현실적으로는 사실과 계획을 한 줄로 적는 연습부터 하는 것이 좋습니다.',
  FC: '현실적으로는 작은 즐거움과 감정을 말과 표정으로 꺼내는 쪽을 먼저 키우면 됩니다.',
  AC: '현실적으로는 상대 말을 듣고 맞추는 장면을 의도적으로 늘리는 것이 우선입니다.',
};

const PRACTICAL_LOWER: Record<EgoScaleId, string> = {
  CP: '현실적으로는 비판·통제가 먼저 나오는 순간을 한 박자 늦추는 쪽이 먼저입니다.',
  NP: '현실적으로는 남 대신 다 해 주려는 습관을 줄이고 거리를 두는 연습이 먼저입니다.',
  A: '현실적으로는 결론을 내리기 전에 기분과 관계를 한 번 더 말로 확인하는 것이 먼저입니다.',
  FC: '현실적으로는 즉흥·충동이 튀는 장면을 짚고 한 단계만 살짝 내리는 것이 좋습니다.',
  AC: '현실적으로는 맞추느라 삼킨 말을 하나 꺼내 보는 연습이 먼저입니다.',
};

const PRACTICAL_RELATIVE_DEFICIT: Record<EgoScaleId, string> = {
  CP: '크게 부족한 수준은 아니므로, 규칙·책임은 지금 균형을 유지한 채 상대적으로 낮은 쪽만 살짝 맞추면 됩니다.',
  NP: '크게 부족한 수준은 아니므로, 돌봄·격려는 한 단계만 의도적으로 보태도 충분할 때가 많습니다.',
  A: '크게 부족한 수준은 아니므로, 판단·계획은 급히 키우기보다 지금 높이를 유지하면서 맞추면 됩니다.',
  FC: '크게 부족한 수준은 아니므로, 즐거움·감정은 한 단계만 살짝 키우고 싶을 때 맞추면 됩니다.',
  AC: '크게 부족한 수준은 아니므로, 맞춤·협조는 무리 없이 유지한 채 낮은 쪽만 조정하면 됩니다.',
};

const PRACTICAL_RELATIVE_EXCESS: Record<EgoScaleId, string> = {
  CP: '실질적으로 과한 수준까지는 아니므로, 통제·비판은 한 박자만 늦추는 정도로도 충분할 때가 많습니다.',
  NP: '실질적으로 과한 수준까지는 아니므로, 돌봄은 줄이기보다 거리 두기만 먼저 연습해도 됩니다.',
  A: '실질적 과잉까지는 아니므로, 결론 전에 관계를 한 번 더 확인하는 습관만 보태도 됩니다.',
  FC: '실질적 과잉까지는 아니므로, 즉흥이 튈 때만 한 단계 살짝 내리면 됩니다.',
  AC: '실질적 과잉까지는 아니므로, 맞춤은 유지하되 자기 말을 한 문장 꺼내는 연습이 먼저입니다.',
};

function stageRecord(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, Plus243Stage> {
  return Object.fromEntries(
    EGO_SCALE_PATTERN_ORDER.map((id) => {
      const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
      return [id, rawScoreToPlus243Tier(raw).stage];
    }),
  ) as Record<EgoScaleId, Plus243Stage>;
}

export type PatternFocal = { id: EgoScaleId; kind: 'deficit' | 'excess' };

/** 44 뱅크 basicPattern 등에서 핵심 척도·결핍/과잉 추출 */
export function parsePatternFormFocal(basicPattern: string): PatternFocal | null {
  const compact = basicPattern.replace(/\s+/g, '');
  const m = compact.match(/^(CP|NP|A|FC|AC)(결핍|과잉)/);
  if (m) {
    return { id: m[1] as EgoScaleId, kind: m[2] === '결핍' ? 'deficit' : 'excess' };
  }
  const spaced = basicPattern.match(/^(CP|NP|A|FC|AC)\s+(결핍|과잉)/);
  if (spaced) {
    return { id: spaced[1] as EgoScaleId, kind: spaced[2] === '결핍' ? 'deficit' : 'excess' };
  }
  return null;
}

function allScalesRecommended(scales?: readonly CounselScaleRow[]): boolean {
  return Boolean(scales?.length === 5 && scales.every((row) => row.action === 'hold'));
}

function stageOf(
  egogram: readonly EgoOkScaleScore[],
  id: EgoScaleId,
  scales?: readonly CounselScaleRow[],
): Plus243Stage {
  return scales?.find((s) => s.id === id)?.stage ?? stageRecord(egogram)[id];
}

function buildRelativeDeficitSentences(
  formName: string,
  focal: PatternFocal,
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
): string[] {
  const role = SCALE_ROLE_KO[focal.id];
  const stages = stageRecord(egogram);
  const stage = stageOf(egogram, focal.id, scales);
  const others = EGO_SCALE_PATTERN_ORDER.filter((id) => id !== focal.id).map((id) => stages[id]);
  const minOther = Math.min(...others);
  const isLowest = stages[focal.id] <= minOther;
  const allHold = allScalesRecommended(scales);

  const lead = allHold
    ? `「${formName}」은 ${role}이 다른 자아보다 조금 낮아 붙은 이름이며, 검사상 다섯 자아가 권장에 가까워 실질적으로 크게 부족한 편은 아닙니다.`
    : `「${formName}」은 절대적으로 약한 ${role}이라기보다, 다른 축보다 상대적으로 낮아 붙은 이름에 가깝습니다.`;

  const tail =
    isLowest && stages[focal.id] < minOther
      ? `다만 ${role}이 가장 낮은 축이라 일상에서는 막히거나 건조하게 느껴질 수는 있습니다.`
      : isPlus243RecommendedStage(stage)
        ? PRACTICAL_RELATIVE_DEFICIT[focal.id]
        : null;

  return tail ? [lead, tail] : [lead];
}

function buildAbsoluteDeficitSentences(
  formName: string,
  focal: PatternFocal,
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
): string[] {
  const role = SCALE_ROLE_KO[focal.id];
  const stages = stageRecord(egogram);
  const fStage = stages[focal.id];
  const others = EGO_SCALE_PATTERN_ORDER.filter((id) => id !== focal.id);
  const otherStages = others.map((id) => stages[id]);
  const avgOther = otherStages.reduce((a, b) => a + b, 0) / otherStages.length;
  const gap = avgOther - fStage;
  const highsAlive = otherStages.filter((s) => s >= 6).length >= 2;
  const isLowest = fStage === Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));

  let lead: string;
  if (highsAlive && isLowest && gap >= 2) {
    lead = `「${formName}」으로 보이는 이 경우, 다른 자아는 살아 있는데 ${role}만 막혀 일상이 건조하고 딱딱해 보이기 쉽습니다.`;
  } else if (fStage <= 2 && avgOther <= 3.5) {
    lead = `「${formName}」에 해당하지만, 지금은 ${role}만이 아니라 다섯 자아가 함께 낮아 전반이 눌린 그림에 가깝습니다.`;
  } else {
    lead = `「${formName}」은 검사상 ${role}이 권장보다 낮아, 표현·즐거움·감정 쪽에서 실질적으로 키우는 주제를 먼저 다루는 편이 맞습니다.`;
  }

  return [lead, PRACTICAL_RAISE[focal.id]];
}

function buildRelativeExcessSentences(
  formName: string,
  focal: PatternFocal,
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
): string[] {
  const role = SCALE_ROLE_KO[focal.id];
  const allHold = allScalesRecommended(scales);
  const lead = allHold
    ? `「${formName}」은 ${role}이 다른 자아보다 조금 높아 붙은 이름이며, 검사상 다섯 자아가 권장에 가까워 실질적으로 과한 편은 아닙니다.`
    : `「${formName}」은 절대적으로 세게 튄 ${role}이라기보다, 다른 축보다 상대적으로 높아 붙은 이름에 가깝습니다.`;
  return [lead, PRACTICAL_RELATIVE_EXCESS[focal.id]];
}

function buildAbsoluteExcessSentences(
  formName: string,
  focal: PatternFocal,
  egogram: readonly EgoOkScaleScore[],
): string[] {
  const role = SCALE_ROLE_KO[focal.id];
  const stages = stageRecord(egogram);
  const fStage = stages[focal.id];
  const otherStages = EGO_SCALE_PATTERN_ORDER.filter((id) => id !== focal.id).map((id) => stages[id]);
  const avgOther = otherStages.reduce((a, b) => a + b, 0) / otherStages.length;
  const gapUp = fStage - avgOther;
  const isHighest = fStage === Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));

  const lead =
    isHighest && gapUp >= 2
      ? `「${formName}」은 검사상 ${role}이 권장보다 높아, 일상에서 먼저 드러나기 쉽습니다.`
      : `「${formName}」에 맞게 ${role}이 세게 작동하는 편이라, 한 단계 내리는 연습을 함께 보는 것이 좋습니다.`;

  return [lead, PRACTICAL_LOWER[focal.id]];
}

function buildFocalFormSupplement(
  egogram: readonly EgoOkScaleScore[],
  formName: string,
  focal: PatternFocal,
  scales?: readonly CounselScaleRow[],
): string[] {
  const stage = stageOf(egogram, focal.id, scales);

  if (focal.kind === 'deficit') {
    if (!isDeficitStage(stage)) {
      return buildRelativeDeficitSentences(formName, focal, egogram, scales);
    }
    return buildAbsoluteDeficitSentences(formName, focal, egogram, scales);
  }

  if (!isExcessStage(stage)) {
    return buildRelativeExcessSentences(formName, focal, egogram, scales);
  }
  return buildAbsoluteExcessSentences(formName, focal, egogram);
}

function buildNamedFormSupplement(
  egogram: readonly EgoOkScaleScore[],
  formName: string,
  scales?: readonly CounselScaleRow[],
): string[] {
  const stages = stageRecord(egogram);
  const sorted = [...EGO_SCALE_PATTERN_ORDER].sort((a, b) => stages[b] - stages[a]);
  const peakId = sorted[0]!;
  const lowId = sorted[sorted.length - 1]!;
  const contour = egogramContourShortLabel([...egogram]);
  const allHold = allScalesRecommended(scales);

  const contourBit = contour && contour !== '복합형' ? `${contour} 곡선에 가깝고 ` : '';
  const lead = `「${formName}」은 ${contourBit}${SCALE_ROLE_KO[peakId]}이 일상에서 먼저 드러나는, 검사 결과에 맞춘 부가 설명입니다.`;

  const tail = allHold
    ? `다섯 자아가 권장에 가까워 형태 이름은 전체 결이며, 실질적으로 급히 바꿀 부분이 많지 않을 수 있습니다.`
    : `${SCALE_ROLE_KO[lowId]}이 가장 낮은 축이라, 이 형태에서 현실적으로 먼저 맞추고 싶은 축을 하나 고르면 됩니다.`;

  return [lead, tail];
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
};

/** 44형 「… 형태의 사람」 한줄일 때만 — 첫 줄 형태명에 맞는 부가 설명 1~2문장 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales,
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  const focal = parsePatternFormFocal(basicPattern.trim());
  const sentences = focal
    ? buildFocalFormSupplement(egogram, formName, focal, scales)
    : buildNamedFormSupplement(egogram, formName, scales);

  return sentences.slice(0, 2);
}
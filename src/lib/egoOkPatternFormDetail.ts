/**
 * 44형 「… 형태의 사람」 한줄 아래 — 같은 유형명이라도 전체 이고그램에 따라 다른 뉘앙스 (1~2문장)
 */
import { EGO_SCALE_PATTERN_ORDER, rawScoreToPlus243Tier, type Plus243Stage } from '@/lib/egogram243Plus';
import { egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { buildPatternFormTypeOpening } from '@/lib/egoOkPatternStyleLead';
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

function kindPhrase(focal: PatternFocal): string {
  const role = SCALE_ROLE_KO[focal.id];
  return focal.kind === 'deficit' ? `${role}이 부족한 유형` : `${role}이 과한 유형`;
}

function buildProfileNuanceSentence(
  egogram: readonly EgoOkScaleScore[],
  focal: PatternFocal,
): string {
  const stages = stageRecord(egogram);
  const role = SCALE_ROLE_KO[focal.id];
  const fStage = stages[focal.id];
  const others = EGO_SCALE_PATTERN_ORDER.filter((id) => id !== focal.id);
  const otherStages = others.map((id) => stages[id]);
  const avgOther = otherStages.reduce((a, b) => a + b, 0) / otherStages.length;
  const gap = avgOther - fStage;
  const minStage = Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
  const isLowest = fStage === minStage;
  const lows = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === minStage);
  const highsAlive = otherStages.filter((s) => s >= 6).length >= 2;
  const contour = egogramContourShortLabel([...egogram]);
  const typeLabel = kindPhrase(focal);

  if (focal.kind === 'deficit') {
    if (highsAlive && isLowest && gap >= 2) {
      return `이름은 같아도 실제로는 다른 자아는 살아 있는데 ${role}만 막혀, ${typeLabel}이라도 일상이 건조하고 딱딱해 보이기 쉽습니다.`;
    }
    if (fStage <= 2 && avgOther <= 3.5) {
      return `이름은 같아도 지금은 ${role}만 약한 게 아니라 다섯 자아가 함께 낮아, ${typeLabel} 전반이 눌린 쪽에 가깝습니다.`;
    }
    if (!isLowest && lows.length === 1) {
      const lowerRole = SCALE_ROLE_KO[lows[0]!];
      return `이름은 같아도 실제 그래프에서는 ${lowerRole} 쪽이 더 비어 있고, ${role}은 상대적으로만 낮습니다.`;
    }
    if (isLowest && gap >= 2) {
      return `이름은 같아도 ${role}이 다른 자아에 비해 확실히 비어, ${typeLabel}이 말 그대로 표현과 즐거움이 약한 쪽에 가깝습니다.`;
    }
    if (contour && contour !== '복합형') {
      return `이름은 같아도 ${contour} 그래프 안에서는 ${role}이 조금 낮아, ${typeLabel}이 막힌 느낌으로 읽히기 쉽습니다.`;
    }
    return `이름은 같아도 척도마다 높낮이가 달라, ${typeLabel}이 전형적인 한 가지 그림으로만 보이지는 않습니다.`;
  }

  const maxStage = Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
  const isHighest = fStage === maxStage;
  const gapUp = fStage - avgOther;
  if (isHighest && gapUp >= 2 && otherStages.filter((s) => s <= 3).length >= 2) {
    return `이름은 같아도 ${role}만 튀고 다른 자아는 낮아, ${typeLabel}이 관계를 흔들기 쉬운 그림입니다.`;
  }
  if (isHighest && gapUp >= 2) {
    return `이름은 같아도 ${role}이 다른 자아보다 한참 높아, ${typeLabel}이 일상에서 먼저 드러나기 쉽습니다.`;
  }
  if (!isHighest) {
    const peakRole = SCALE_ROLE_KO[
      EGO_SCALE_PATTERN_ORDER.find((id) => stages[id] === maxStage)!
    ];
    return `이름은 같아도 실제로는 ${peakRole} 쪽이 더 크고, ${role} 과함은 상대적인 편입니다.`;
  }
  return `이름은 같아도 ${contour !== '복합형' ? `${contour} ` : ''}그래프 안에서 ${role}이 조금 세게 나오는 ${typeLabel}입니다.`;
}

function buildPracticalSentence(
  egogram: readonly EgoOkScaleScore[],
  focal: PatternFocal,
  scales?: readonly CounselScaleRow[],
): string | null {
  const row = scales?.find((s) => s.id === focal.id);
  const stage = row?.stage ?? stageRecord(egogram)[focal.id];

  if (focal.kind === 'deficit') {
    if (!isDeficitStage(stage) && stage > 3) return null;
    return PRACTICAL_RAISE[focal.id];
  }
  if (!isExcessStage(stage)) return null;
  return PRACTICAL_LOWER[focal.id];
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
};

/** 44형 형태명 한줄이 잡힐 때만 — 강조 1~2문장 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales,
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const focal = parsePatternFormFocal(basicPattern.trim());
  const sentences: string[] = [];

  if (focal) {
    sentences.push(buildProfileNuanceSentence(egogram, focal));
    const practical = buildPracticalSentence(egogram, focal, scales);
    if (practical) sentences.push(practical);
  } else {
    const stages = stageRecord(egogram);
    const minStage = Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
    const maxStage = Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
    const lowIds = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === minStage);
    const highIds = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === maxStage);
    const contour = egogramContourShortLabel([...egogram]);
    if (lowIds.length === 1 && highIds.length >= 1 && maxStage - minStage >= 3) {
      sentences.push(
        `${contour !== '복합형' ? `${contour}에 가깝고, ` : ''}${SCALE_ROLE_KO[lowIds[0]!]}이 가장 비어 있고 ${SCALE_ROLE_KO[highIds[0]!]} 쪽이 앞서는 그림입니다.`,
      );
    } else {
      sentences.push(
        `${contour !== '복합형' ? `${contour} ` : ''}그래프에서 척도마다 차이가 있어, 형태 이름만으로는 실제 쓰임이 다르게 보일 수 있습니다.`,
      );
    }
  }

  return sentences.slice(0, 2);
}
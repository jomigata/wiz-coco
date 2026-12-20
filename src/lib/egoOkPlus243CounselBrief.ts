import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { matchBestPattern44, pattern44FormTraitSentence } from '@/lib/egoOkPattern44Match';
import { buildPatternStyleTraitOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import { isDeficitStage, isExcessStage, isUrgentRaiseStage } from '@/lib/egogramManualNineStage';
import { buildEgogramPairInfluence, EGO_PATTERN_TRAIT_LABEL } from '@/lib/egoOkCbaInteraction';

export type CounselBriefAction = 'raise-urgent' | 'raise' | 'hold' | 'lower' | 'lower-urgent';

export type CounselScaleRow = {
  id: EgoScaleId;
  name: string;
  stage: Plus243Stage;
  bandLabel: string;
  action: CounselBriefAction;
  actionLabel: string;
  focus: string;
};

export type CounselMustLine = {
  /** 자아·단계. 설명과 줄을 나눠 구분한다. */
  label: string;
  text: string;
};

export type CounselMustItem = {
  title: string;
  lines: CounselMustLine[];
};

/** 상담에 꼭 필요한 주제 — 검사 근거와 상담에서 다룰 내용을 나란히 둔다. */
export type CounselTopic = {
  title: string;
  /** 자아·단계 등 짧은 근거 표시 */
  label: string;
  /** 검사가 말하는 이유 (쉬운 문장) */
  evidence: string;
  /** 상담에서 다룰 내용 */
  counsel: string;
};

export type CounselPairRow = {
  id: string;
  title: string;
  stages: string;
  influence: string;
  counsel: string;
  attention: boolean;
};

export type Plus243CounselBrief = {
  /** 한눈에 읽는 패턴 요약 */
  summary: string;
  scales: CounselScaleRow[];
  musts: CounselMustItem[];
  /** 상담에 꼭 필요한 주제 (표기용) */
  topics: CounselTopic[];
  pairs: CounselPairRow[];
};

/** @deprecated use EGO_PATTERN_TRAIT_LABEL — C–B–A 상호작용 모듈과 동일 라벨 */
const PATTERN_TRAIT = EGO_PATTERN_TRAIT_LABEL;

/** A 과잉 — 상담 주제 카드에만 쓰는 전체 문장 (표·musts와 중복하지 않음) */
const A_EXCESS_TOPIC_COUNSEL =
  '결론을 말하기 전에 내 기분 하나, 상대 마음 하나를 말로 꺼내고, 성인 자아(A)는 한 단계만 낮춥니다.';

const PLAIN_NAME: Record<EgoScaleId, string> = {
  CP: '규칙·책임(CP)',
  NP: '돌봄·격려(NP)',
  A: '생각·판단(A)',
  FC: '표현·즐거움(FC)',
  AC: '배려·맞춤(AC)',
};

const FOCUS: Record<EgoScaleId, { low: string; mid: string; high: string }> = {
  CP: {
    low: '규칙과 책임을 스스로 세우기 어렵고, 규칙 감각이 흐려질 수 있습니다.',
    mid: '원칙과 책임을 지금 높이로 잘 쓰고 있습니다. 그대로 유지하면 됩니다.',
    high: '비판과 통제가 세져, 관계에서 상대가 위축되기 쉽습니다.',
  },
  NP: {
    low: '돌봄과 격려가 비어, 관계가 차갑게 느껴질 수 있습니다.',
    mid: '배려와 격려를 지금 높이로 잘 쓰고 있습니다. 그대로 유지하면 됩니다.',
    high: '챙김이 과해져, 상대의 스스로 하려는 힘이 줄 수 있습니다.',
  },
  A: {
    low: '사실로 정리하고 계획하기가 약해, 조율이 잘 안 됩니다.',
    mid: '사실과 계획으로 다른 자아를 한 줄씩 정리할 수 있습니다.',
    high: '머리로 먼저 결론을 내어, 내 기분과 상대 마음을 놓치기 쉽습니다.',
  },
  FC: {
    low: '표현과 즐거움이 잘 안 나와, 위축되거나 닫혀 보이기 쉽습니다.',
    mid: '자발적인 표현을 지금 높이로 잘 쓰고 있습니다. 그대로 유지하면 됩니다.',
    high: '충동과 즉흥이 커져, 약속과 관계가 흔들리기 쉽습니다.',
  },
  AC: {
    low: '협력과 경청이 약해, 관계가 잘 이어지지 않을 수 있습니다.',
    mid: '협력과 경청을 지금 높이로 잘 쓰고 있습니다. 그대로 유지하면 됩니다.',
    high: '맞추는 힘이 과해져, 자기 욕구를 말하기 어렵습니다.',
  },
};

const TALK: Record<EgoScaleId, { low: string; mid: string; high: string }> = {
  CP: {
    low: '「요즘 스스로 지키는 규칙은 무엇인지」「작은 약속을 어디에 둘지」를 말해 보고, 규칙·책임을 한 단계만 키우는 실천을 정합니다.',
    mid: '원칙이 잘 쓰이는 장면을 짧게 확인하고, 더 세게 누르지 않도록 지금 높이를 유지합니다.',
    high: '「비판이 먼저 나오던 장면」을 짚고, 말하기 전에 한 박자 쉬어 강도를 한 단계만 낮춥니다.',
  },
  NP: {
    low: '「누구에게 따뜻한 말 한마디를 건넬지」를 구체적으로 정하고, 돌봄·격려를 한 단계만 키웁니다.',
    mid: '배려가 잘 쓰이는 장면을 확인하고, 과하게 챙기지 않도록 지금 높이를 유지합니다.',
    high: '「상대 대신 다 해 주던 장면」을 짚고, 거절·거리를 한 번 연습하며 강도를 한 단계만 낮춥니다.',
  },
  A: {
    low: '문제와 목표를 한 문장으로 적어 보고, 생각·판단을 한 단계만 키우는 연습을 합니다.',
    mid: '다른 자아를 바꾸기 전에 「무엇을 먼저 할지」를 한 줄로 정리하는 습관을 유지합니다.',
    high: A_EXCESS_TOPIC_COUNSEL,
  },
  FC: {
    low: '「언제 마음이 막히는지」「작은 즐거움을 어디에 둘지」를 말해 보고, 표현·즐거움을 한 단계만 키웁니다.',
    mid: '자유롭게 표현되는 장면을 짧게 확인하고, 지금 높이를 유지합니다.',
    high: '즉흥으로 관계가 흔들린 장면을 짚고, 말하기·행동 전에 한 박자 쉬어 강도를 한 단계만 낮춥니다.',
  },
  AC: {
    low: '「상대 말을 한 번 더 듣는 장면」을 정해, 배려·맞춤을 한 단계만 키웁니다.',
    mid: '협력과 경청이 잘 쓰이는 장면을 확인하고, 지금 높이를 유지합니다.',
    high: '「맞추느라 참은 말」을 하나 꺼내 보고, 자기 욕구를 한 문장으로 말하는 연습을 하며 강도를 한 단계만 낮춥니다.',
  },
};

function stageOf(scale: EgoOkScaleScore): Plus243Stage {
  return rawScoreToPlus243Tier(scale.raw).stage;
}

function actionOf(stage: number): CounselBriefAction {
  if (stage <= 2) return 'raise-urgent';
  if (stage <= 3) return 'raise';
  if (stage <= 6) return 'hold';
  if (stage === 7) return 'lower';
  return 'lower-urgent';
}

function actionLabel(action: CounselBriefAction): string {
  if (action === 'raise-urgent') return '한 단계 올리기 · 급선무';
  if (action === 'raise') return '한 단계 올려 권장으로';
  if (action === 'lower') return '한 단계 내리기';
  if (action === 'lower-urgent') return '한 단계 내리기 · 급선무';
  return '유지';
}

function bandLabel(stage: number): string {
  if (isUrgentRaiseStage(stage)) return '매우 낮음';
  if (isDeficitStage(stage)) return '부족';
  if (isExcessStage(stage)) return '과잉';
  return '권장';
}

function focusLine(id: EgoScaleId, stage: number): string {
  const copy = FOCUS[id];
  if (isDeficitStage(stage)) return copy.low;
  if (isExcessStage(stage)) return copy.high;
  return copy.mid;
}

function talkLine(id: EgoScaleId, stage: number): string {
  const copy = TALK[id];
  if (isDeficitStage(stage)) return copy.low;
  if (isExcessStage(stage)) return copy.high;
  return copy.mid;
}

function scaleRow(scale: EgoOkScaleScore): CounselScaleRow {
  const stage = stageOf(scale);
  const action = actionOf(stage);
  return {
    id: scale.id,
    name: EGO_ENERGY_DISPLAY_NAMES[scale.id],
    stage,
    bandLabel: bandLabel(stage),
    action,
    actionLabel: actionLabel(action),
    focus: focusLine(scale.id, stage),
  };
}

function pairInfluence(leftId: EgoScaleId, leftStage: number, rightId: EgoScaleId, rightStage: number) {
  return buildEgogramPairInfluence(leftId, leftStage, rightId, rightStage);
}

function adultRow(stage: number): CounselPairRow {
  let influence = '성인 자아(A)로, 다른 자아를 바꾸기 전에 문제와 목표를 한 줄로 정리하는 자리입니다.';
  let counsel = '성인 자아(A)는 지금 높이로 조율합니다.';
  let attention = false;
  if (isUrgentRaiseStage(stage)) {
    influence = '생각·판단(A)이 매우 낮아, 다른 자아를 조율할 힘이 약합니다.';
    counsel = '성인 자아(A)도 한 단계 키우는 것을 먼저 정합니다.';
    attention = true;
  } else if (isDeficitStage(stage)) {
    influence = '성인 자아(A)로 조율은 가능하지만, 아직 권장보다 낮습니다.';
    counsel = '성인 자아(A)를 한 단계 올려 권장 구간으로 갑니다.';
    attention = true;
  } else if (isExcessStage(stage)) {
    influence = '성인 자아(A)가 머리로 먼저 결론을 내면, 내 기분과 상대 마음이 빠지기 쉽습니다.';
    counsel = '감정·상대 마음을 먼저 말한 뒤, 성인 자아(A)는 한 단계만 낮춥니다.';
    attention = true;
  }
  return {
    id: 'A',
    title: 'A 조율',
    stages: `A ${stage}단계`,
    influence,
    counsel,
    attention,
  };
}

function topicFromScale(row: CounselScaleRow, title: string): CounselTopic {
  return {
    title,
    label: `${row.id} ${row.stage}단계 · ${row.bandLabel}`,
    evidence: row.focus,
    counsel: talkLine(row.id, row.stage),
  };
}

function adultPairTopicActive(pairs: CounselPairRow[]): boolean {
  return pairs.some((pair) => pair.id === 'A' && pair.attention);
}

function topicFromPair(pair: CounselPairRow): CounselTopic {
  const title =
    pair.id === 'A'
      ? '성인 자아(A)로 조율하기'
      : pair.id === 'CP-NP'
        ? '규칙·책임(CP)과 돌봄·격려(NP)의 균형'
        : '표현·즐거움(FC)과 배려·맞춤(AC)의 균형';
  const counsel =
    pair.id === 'A' && isExcessStageFromPair(pair) ? A_EXCESS_TOPIC_COUNSEL : pair.counsel;
  return {
    title,
    label: pair.stages,
    evidence: pair.influence,
    counsel,
  };
}

function isExcessStageFromPair(pair: CounselPairRow): boolean {
  const m = /A\s+(\d+)/.exec(pair.stages);
  if (!m) return false;
  return isExcessStage(Number(m[1]));
}

function buildMusts(scales: CounselScaleRow[], pairs: CounselPairRow[]): CounselMustItem[] {
  const musts: CounselMustItem[] = [];
  const urgent = scales.filter((row) => row.action === 'raise-urgent');
  const raise = scales.filter((row) => row.action === 'raise');
  const lower = scales.filter((row) => row.action === 'lower' || row.action === 'lower-urgent');
  const allUrgent = scales.every((row) => row.action === 'raise-urgent');
  const allDeficit = scales.every((row) => row.action === 'raise-urgent' || row.action === 'raise');

  if (allUrgent) {
    musts.push({
      title: '다섯 자아 모두 한 단계씩 키우기',
      lines: [
        {
          label: '',
          text: '지금은 1~2단계라 서로 도움을 주고받을 힘이 약합니다. 높낮이 비교보다, 낮은 쪽부터 한 단계씩 올리는 실천을 이번 상담의 과제로 정합니다.',
        },
      ],
    });
  } else if (allDeficit) {
    musts.push({
      title: '부족한 에너지를 먼저 키우기',
      lines: [
        {
          label: scales.map((row) => `${row.id} ${row.stage}단계`).join(' · '),
          text: '모두 권장(4~6)보다 낮습니다. 각 자아를 한 단계씩 키우는 순서를 말로 정합니다.',
        },
      ],
    });
  } else {
    if (urgent.length) {
      musts.push({
        title: '매우 낮은 자아를 먼저 키우기',
        lines: urgent.map((row) => ({ label: `${row.id} ${row.stage}단계`, text: row.focus })),
      });
    }
    if (raise.length) {
      musts.push({
        title: '권장 직전 자아를 한 단계 올리기',
        lines: raise.map((row) => ({ label: `${row.id} ${row.stage}단계`, text: row.focus })),
      });
    }
    if (lower.length) {
      musts.push({
        title: '과잉 자아를 한 단계 내리기',
        lines: lower.map((row) => ({ label: `${row.id} ${row.stage}단계`, text: row.focus })),
      });
    }
  }

  if (!allUrgent && !allDeficit) {
    for (const pair of pairs) {
      if (!pair.attention) continue;
      musts.push({
        title: `${pair.title} 영향`,
        lines: [
          {
            label: pair.stages,
            text:
              pair.id === 'A'
                ? pair.influence
                : `${pair.influence} ${pair.counsel}`,
          },
        ],
      });
    }
  }

  if (!musts.length) {
    musts.push({
      title: '권장 구간 유지',
      lines: [
        {
          label: '',
          text: '다섯 자아가 권장(4~6) 안에 있어, 이번 상담에서 급히 올릴 자아도 내릴 자아도 없습니다. 내담자가 원하는 특성만 한 단계 안에서 맞춥니다.',
        },
      ],
    });
  }
  return musts;
}

function buildTopics(scales: CounselScaleRow[], pairs: CounselPairRow[]): CounselTopic[] {
  const topics: CounselTopic[] = [];
  const urgent = scales.filter((row) => row.action === 'raise-urgent');
  const raise = scales.filter((row) => row.action === 'raise');
  const lower = scales.filter((row) => row.action === 'lower' || row.action === 'lower-urgent');
  const allUrgent = scales.every((row) => row.action === 'raise-urgent');
  const allDeficit = scales.every((row) => row.action === 'raise-urgent' || row.action === 'raise');

  if (allUrgent) {
    topics.push({
      title: '다섯 자아를 한 단계씩 키우기',
      label: scales.map((row) => `${row.id} ${row.stage}`).join(' · '),
      evidence:
        '다섯 자아가 모두 1~2단계로 매우 낮습니다. 지금은 서로 도움을 주고받을 힘이 약해, 높낮이 비교보다 키우기가 먼저입니다.',
      counsel:
        '이번 상담에서 「가장 먼저 키울 자아 하나」를 고르고, 그 자아를 한 단계만 올리는 작은 실천을 정합니다. 나머지는 다음 회기에 이어갑니다.',
    });
    return topics;
  }

  if (allDeficit) {
    topics.push({
      title: '부족한 에너지를 먼저 키우기',
      label: scales.map((row) => `${row.id} ${row.stage}`).join(' · '),
      evidence: '다섯 자아가 모두 권장(4~6단계)보다 낮습니다. 「과잉」으로 보지 않고, 각각 한 단계씩 키우는 방향이 맞습니다.',
      counsel: '키울 순서를 말로 정한 뒤, 이번 회기에는 가장 급한 자아 하나만 한 단계 올리는 실천을 정합니다.',
    });
    return topics;
  }

  const skipAScaleTopic = adultPairTopicActive(pairs);

  for (const row of urgent) {
    if (skipAScaleTopic && row.id === 'A') continue;
    topics.push(topicFromScale(row, `${PLAIN_NAME[row.id]} 먼저 키우기`));
  }
  for (const row of raise) {
    if (skipAScaleTopic && row.id === 'A') continue;
    topics.push(topicFromScale(row, `${PLAIN_NAME[row.id]} 한 단계 올리기`));
  }
  for (const row of lower) {
    if (skipAScaleTopic && row.id === 'A') continue;
    topics.push(topicFromScale(row, `${PLAIN_NAME[row.id]} 한 단계 내리기`));
  }

  for (const pair of pairs) {
    if (!pair.attention) continue;
    topics.push(topicFromPair(pair));
  }

  if (!topics.length) {
    topics.push({
      title: '권장 구간을 유지하며 원하는 특성만 맞추기',
      label: '다섯 자아 · 권장(4~6)',
      evidence: '다섯 자아가 권장 구간 안에 있어, 급히 올리거나 내릴 자아는 없습니다.',
      counsel:
        '내담자가 키우고 싶은 특성, 줄이고 싶은 특성을 듣고, 4~6단계 안에서 한 단계만 맞추는 연습을 합니다.',
    });
  }

  return topics;
}

export type CounselBriefFormReference = {
  heading: string;
  lines: string[];
};

export type CounselBriefPatternCard = {
  /** A — 검사 윤곽 (주력·낮은 쪽 + 단계·구간) */
  situation: string;
  counselFocus: string;
  /** B — 243+ 성격 한 줄 + 실측 FOCUS (과잉·부족 우선) */
  profileTraitLines?: string[];
  /** 접힌 교재 44형 참고 (실측과 어긋날 수 있음) */
  formReference?: CounselBriefFormReference;
};

/** @deprecated profileTraitLines 사용 */
export type CounselBriefPatternCardLegacy = CounselBriefPatternCard & { formDetailLines?: string[] };

export type CounselEnergyScaleGroups = {
  peaks: CounselScaleRow[];
  weaks: CounselScaleRow[];
  /** 5자아 동일 단계일 때 */
  flatStage?: number;
};

function highLowScaleGroups(scales: CounselScaleRow[]): {
  highs: CounselScaleRow[];
  lows: CounselScaleRow[];
  allSameStage: boolean;
} {
  const highs = scales.reduce<CounselScaleRow[]>((acc, row) => {
    if (!acc.length || row.stage > acc[0]!.stage) return [row];
    if (row.stage === acc[0]!.stage) acc.push(row);
    return acc;
  }, []);
  const lows = scales.reduce<CounselScaleRow[]>((acc, row) => {
    if (!acc.length || row.stage < acc[0]!.stage) return [row];
    if (row.stage === acc[0]!.stage) acc.push(row);
    return acc;
  }, []);
  const allSameStage =
    scales.length >= 5 && highs.length === scales.length && lows.length === scales.length;
  return { highs, lows, allSameStage };
}

function actionSortKey(action: CounselBriefAction): number {
  const order: CounselBriefAction[] = ['raise-urgent', 'lower-urgent', 'raise', 'lower', 'hold'];
  return order.indexOf(action);
}

function outlineScaleChunk(rows: CounselScaleRow[]): string {
  if (!rows.length) return '—';
  const stage = rows[0]!.stage;
  const band = rows[0]!.bandLabel;
  const bandSuffix = band === '권장' ? '권장' : band;
  const label =
    rows.length > 1
      ? rows.map((row) => PLAIN_NAME[row.id]).join('·')
      : PLAIN_NAME[rows[0]!.id];
  const tie = rows.length > 1 ? '·동일 높이' : '';
  return `${label}(${stage}단계·${bandSuffix}${tie})`;
}

/** 상담 카드 첫 줄 — 실측 주력·낮은 쪽 윤곽 */
export function counselBriefProfileOutlineLine(scales: CounselScaleRow[]): string {
  const groups = counselEnergyExtremeScaleGroups(scales);
  if (groups.flatStage != null) {
    const stage = groups.flatStage;
    const band = scales[0]?.bandLabel ?? '권장';
    const bandSuffix = band === '권장' ? '권장' : band;
    const allExcess = scales.every((row) => isExcessStage(row.stage));
    const allDeficit = scales.every((row) => isDeficitStage(row.stage));
    if (allExcess) {
      return `다섯 자아가 모두 ${stage}단계(${bandSuffix})로 같은 높이의 과잉입니다.`;
    }
    if (allDeficit) {
      return `다섯 자아가 모두 ${stage}단계(${bandSuffix})로 같은 높이의 부족입니다.`;
    }
    return `다섯 자아가 모두 ${stage}단계(${bandSuffix})로 높낮이 차가 없습니다.`;
  }
  const lowLabel = counselRelativeLowEnergyLabel(groups.weaks).lineLabel;
  return `주력은 ${outlineScaleChunk(groups.peaks)}이고, ${lowLabel}은 ${outlineScaleChunk(groups.weaks)}입니다.`;
}

/** 상담 카드 본문 — B 혼합 (스타일 한 줄 + FOCUS) */
export function counselBriefProfileTraitLines(
  scales: CounselScaleRow[],
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
): string[] {
  const lines: string[] = [];
  const styleLine = buildPatternStyleTraitOpening(egogram, scales, basicPattern);
  if (styleLine.trim()) lines.push(styleLine);

  const allUrgent = scales.every((row) => row.action === 'raise-urgent');
  const allDeficit = scales.every((row) => row.action === 'raise-urgent' || row.action === 'raise');
  const allOk = scales.every((row) => row.action === 'hold');

  if (allUrgent) {
    lines.push('다섯 자아가 모두 매우 낮아, 높낮이 비교보다 한 단계씩 키우는 실천부터 정하는 상담이 맞습니다.');
    return lines.slice(0, 3);
  }
  if (allDeficit) {
    lines.push('다섯 자아가 권장보다 낮아, 과잉으로 보지 않고 부족한 축부터 한 단계씩 키우는 상담이 맞습니다.');
    return lines.slice(0, 3);
  }
  if (allOk) {
    lines.push('다섯 자아가 권장 구간 안에 있어, 급한 조정보다 유지와 한 단계 미세 조정이 맞습니다.');
    return lines.slice(0, 3);
  }

  const actionable = scales
    .filter((row) => row.action !== 'hold')
    .sort((a, b) => actionSortKey(a.action) - actionSortKey(b.action));

  for (const row of actionable.slice(0, styleLine.trim() ? 2 : 3)) {
    lines.push(`${PLAIN_NAME[row.id]} — ${row.focus}`);
  }

  return lines.slice(0, 3);
}

/** 접힌 「교재 형태 참고」 — 44형 narrative는 여기만 */
export function counselBriefFormReference(
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
): CounselBriefFormReference | null {
  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return null;

  const match = matchBestPattern44(egogram);
  const confident = match.confident && match.name.length > 0;
  const heading = confident
    ? `교재 형태 참고 · ${formName}`
    : `유사 형태 참고 · ${formName}`;

  const lines: string[] = [];
  lines.push(
    confident
      ? '교재 44형 중 이 검사 그래프와 가장 가까운 형태 이름입니다. 아래는 전형 설명이며, 실측과 다를 수 있습니다.'
      : '실측과 완전히 맞지 않을 수 있는 참고용 형태 이름입니다. 전형 설명만 참고하세요.',
  );
  const trait = pattern44FormTraitSentence(formName);
  if (trait) lines.push(trait);

  return { heading, lines };
}

function attachProfileBrief(
  scales: CounselScaleRow[],
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
  counselFocus: string,
): CounselBriefPatternCard {
  const profileTraitLines = counselBriefProfileTraitLines(scales, egogram, basicPattern);
  return {
    situation: counselBriefProfileOutlineLine(scales),
    counselFocus,
    profileTraitLines: profileTraitLines.length ? profileTraitLines : undefined,
    formReference: counselBriefFormReference(egogram, basicPattern) ?? undefined,
  };
}

/** 그래프 우측 상단 카드 — 검사 윤곽·실측 특성·상담 방향 (주력/취약 수치는 하단 카드) */
export function counselBriefPatternCard(
  scales: CounselScaleRow[],
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): CounselBriefPatternCard {
  const { allSameStage } = highLowScaleGroups(scales);
  const allUrgent = scales.every((row) => row.action === 'raise-urgent');
  const allDeficit = scales.every((row) => row.action === 'raise-urgent' || row.action === 'raise');
  const allOk = scales.every((row) => row.action === 'hold');

  if (allUrgent) {
    return attachProfileBrief(
      scales,
      egogram,
      basicPattern,
      '상담에서는 높낮이 비교보다 「한 단계씩 키우기」를 먼저 다룹니다.',
    );
  }
  if (allDeficit) {
    return attachProfileBrief(
      scales,
      egogram,
      basicPattern,
      '「과잉」으로 보지 않고 부족한 쪽부터 한 단계씩 키우는 상담이 맞습니다.',
    );
  }
  if (allOk) {
    return attachProfileBrief(
      scales,
      egogram,
      basicPattern,
      '급히 바꾸기보다 잘 쓰는 특성을 유지하고, 원하는 부분만 한 단계 안에서 맞춥니다.',
    );
  }
  if (allSameStage) {
    const allExcess = scales.every((row) => isExcessStage(row.stage));
    const allDeficitOnly = scales.every((row) => isDeficitStage(row.stage));
    if (allExcess) {
      return attachProfileBrief(
        scales,
        egogram,
        basicPattern,
        '높은 쪽·낮은 쪽을 나누기 어렵고, 과한 축을 한 단계씩 내리는 주제를 우선합니다.',
      );
    }
    if (allDeficitOnly) {
      return attachProfileBrief(
        scales,
        egogram,
        basicPattern,
        '주력·취약 비교보다, 키울 축을 하나 골라 한 단계만 올리는 실천을 먼저 정합니다.',
      );
    }
    return attachProfileBrief(
      scales,
      egogram,
      basicPattern,
      '급히 바꾸기보다, 맞추고 싶은 특성 하나만 한 단계 안에서 조정합니다.',
    );
  }
  return attachProfileBrief(
    scales,
    egogram,
    basicPattern,
    '약한 쪽을 키우거나 과한 쪽을 한 단계만 낮추는 주제를 우선으로 다룹니다.',
  );
}

/**
 * 주력과 짝이 되는 상대적 낮음 라벨.
 * 권장(4~6단계) 안이면 「취약」이 아니라 「낮은 쪽」.
 */
export function counselRelativeLowEnergyLabel(weakRows: readonly CounselScaleRow[]): {
  lineLabel: string;
  cardTitle: string;
} {
  if (!weakRows.length) {
    return { lineLabel: '낮은 쪽', cardTitle: '주력 · 낮은 쪽 에너지' };
  }
  const minStage = Math.min(...weakRows.map((row) => row.stage));
  if (isPlus243RecommendedStage(minStage as Plus243Stage)) {
    return { lineLabel: '낮은 쪽', cardTitle: '주력 · 낮은 쪽 에너지' };
  }
  if (minStage <= 3) {
    return { lineLabel: '부족 쪽', cardTitle: '주력 · 부족 쪽 에너지' };
  }
  return { lineLabel: '상대적 낮음', cardTitle: '주력 · 상대적 낮음' };
}

/** 그래프 우측 하단 카드 — 주력/취약 자아 (구조화) */
export function counselEnergyExtremeScaleGroups(scales: CounselScaleRow[]): CounselEnergyScaleGroups {
  if (!scales.length) {
    return { peaks: [], weaks: [] };
  }
  const maxStage = Math.max(...scales.map((row) => row.stage));
  const minStage = Math.min(...scales.map((row) => row.stage));
  if (maxStage === minStage && scales.length >= 5) {
    return { peaks: scales, weaks: [], flatStage: maxStage };
  }
  return {
    peaks: scales.filter((row) => row.stage === maxStage),
    weaks: scales.filter((row) => row.stage === minStage),
  };
}

/** 상담 패널 상단 — 주력/취약 한 줄 (단계가 모두 같을 때 중복 나열 방지) */
export function counselEnergyExtremeLines(scales: CounselScaleRow[]): { peak: string; weak: string } {
  if (!scales.length) {
    return { peak: '', weak: '' };
  }
  const maxStage = Math.max(...scales.map((row) => row.stage));
  const minStage = Math.min(...scales.map((row) => row.stage));
  if (maxStage === minStage && scales.length >= 5) {
    const stage = maxStage;
    const allExcess = scales.every((row) => isExcessStage(row.stage));
    const allDeficit = scales.every((row) => isDeficitStage(row.stage));
    const tieLow = isPlus243RecommendedStage(stage as Plus243Stage)
      ? '낮은 쪽'
      : allDeficit
        ? '부족 쪽'
        : '상대적 낮음';
    return {
      peak: `주력 에너지: 다섯 자아 모두 ${stage}단계 (높낮이 동일)`,
      weak: allExcess
        ? `${tieLow}: 단계 차 없음 — 과잉 구간이므로 내릴 축을 골라 한 단계만 낮춥니다.`
        : allDeficit
          ? `${tieLow}: 단계 차 없음 — 부족 구간이므로 키울 축을 골라 한 단계만 올립니다.`
          : `${tieLow}: 단계 차 없음 — 권장 구간이라 낮은 축 비교보다 맞추고 싶은 특성을 고릅니다.`,
    };
  }
  const highs = scales.filter((row) => row.stage === maxStage);
  const lows = scales.filter((row) => row.stage === minStage);
  const lowLabel = counselRelativeLowEnergyLabel(lows).lineLabel;
  return {
    peak:
      highs.length > 1
        ? `주력 에너지: ${highs.map((row) => `${row.id}(${row.stage}단계)`).join(' · ')} (같은 높이)`
        : `주력 에너지: ${highs[0]!.id}(${highs[0]!.stage}단계)`,
    weak:
      lows.length > 1
        ? `${lowLabel}: ${lows.map((row) => `${row.id}(${row.stage}단계)`).join(' · ')} (같은 낮이)`
        : `${lowLabel}: ${lows[0]!.id}(${lows[0]!.stage}단계)`,
  };
}

function summaryWhenAllStagesEqual(
  scales: CounselScaleRow[],
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
): string {
  const traitLead = buildPatternStyleTraitOpening(egogram, scales, basicPattern);
  const stage = scales[0]!.stage;
  const allExcess = scales.every((row) => isExcessStage(row.stage));
  const allDeficit = scales.every((row) => isDeficitStage(row.stage));
  const outline = counselBriefProfileOutlineLine(scales);
  if (allExcess) {
    return (
      `${outline} ${traitLead} 높은 쪽·낮은 쪽을 나누기 어렵고, 상담에서는 과한 축을 한 단계씩 내리는 주제를 우선합니다.`
    );
  }
  if (allDeficit) {
    return (
      `${outline} ${traitLead} 주력·취약 비교보다, 키울 축을 하나 골라 한 단계만 올리는 실천을 먼저 정합니다.`
    );
  }
  return (
    `${outline} ${traitLead} 상담에서는 급히 바꾸기보다, 내담자가 맞추고 싶은 특성 하나만 한 단계 안에서 조정합니다.`
  );
}

function buildSummary(
  scales: CounselScaleRow[],
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): string {
  const highs = scales.reduce<CounselScaleRow[]>((acc, row) => {
    if (!acc.length || row.stage > acc[0]!.stage) return [row];
    if (row.stage === acc[0]!.stage) acc.push(row);
    return acc;
  }, []);
  const lows = scales.reduce<CounselScaleRow[]>((acc, row) => {
    if (!acc.length || row.stage < acc[0]!.stage) return [row];
    if (row.stage === acc[0]!.stage) acc.push(row);
    return acc;
  }, []);
  const outline = counselBriefProfileOutlineLine(scales);
  const traitLead = buildPatternStyleTraitOpening(egogram, scales, basicPattern);
  const highText = highs.map((row) => `${row.id}(${row.stage}단계)`).join(' · ');
  const lowText = lows.map((row) => `${row.id}(${row.stage}단계)`).join(' · ');
  const allUrgent = scales.every((row) => row.action === 'raise-urgent');
  const allDeficit = scales.every((row) => row.action === 'raise-urgent' || row.action === 'raise');
  const allOk = scales.every((row) => row.action === 'hold');

  if (allUrgent) {
    return `${outline} ${traitLead} 상담에서는 높낮이 비교보다 「한 단계씩 키우기」를 먼저 다룹니다.`;
  }
  if (allDeficit) {
    return `${outline} ${traitLead} 「과잉」으로 보지 않고 부족한 쪽부터 한 단계씩 키우는 상담이 맞습니다.`;
  }
  if (allOk) {
    return `${outline} ${traitLead} 상담에서는 급히 바꾸기보다 잘 쓰는 특성을 유지하고 원하는 부분만 한 단계 안에서 맞춥니다.`;
  }
  const allSameStage =
    scales.length >= 5 && highs.length === scales.length && lows.length === scales.length;
  if (allSameStage) {
    return summaryWhenAllStagesEqual(scales, egogram, basicPattern);
  }
  return (
    `${outline} ${traitLead} ` +
    `가장 잘 쓰는 에너지는 ${highText}이고, 상대적으로 약한 쪽은 ${lowText}입니다. ` +
    `상담에서는 약한 쪽을 키우거나 과한 쪽을 한 단계만 낮추는 주제를 우선으로 다룹니다.`
  );
}

export function buildPlus243CounselBrief(
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): Plus243CounselBrief {
  const byId = Object.fromEntries(egogram.map((scale) => [scale.id, scale])) as Partial<
    Record<EgoScaleId, EgoOkScaleScore>
  >;
  const scales = EGO_SCALE_PATTERN_ORDER.flatMap((id) => {
    const scale = byId[id];
    return scale ? [scaleRow(scale)] : [];
  });
  const stage = (id: EgoScaleId) => scales.find((row) => row.id === id)?.stage ?? 5;
  const cpNp = pairInfluence('CP', stage('CP'), 'NP', stage('NP'));
  const fcAc = pairInfluence('FC', stage('FC'), 'AC', stage('AC'));
  const pairs: CounselPairRow[] = [
    {
      id: 'CP-NP',
      title: 'CP ↔ NP',
      stages: `CP ${stage('CP')} · NP ${stage('NP')}`,
      ...cpNp,
    },
    {
      id: 'FC-AC',
      title: 'FC ↔ AC',
      stages: `FC ${stage('FC')} · AC ${stage('AC')}`,
      ...fcAc,
    },
    adultRow(stage('A')),
  ];
  return {
    summary: buildSummary(scales, egogram, basicPattern),
    scales,
    pairs,
    musts: buildMusts(scales, pairs),
    topics: buildTopics(scales, pairs),
  };
}

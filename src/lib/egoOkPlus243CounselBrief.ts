import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { isDeficitStage, isExcessStage, isUrgentRaiseStage } from '@/lib/egogramManualNineStage';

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

export type CounselPairRow = {
  id: string;
  title: string;
  stages: string;
  influence: string;
  counsel: string;
  attention: boolean;
};

export type Plus243CounselBrief = {
  scales: CounselScaleRow[];
  musts: CounselMustItem[];
  pairs: CounselPairRow[];
};

/** 설명 문장 — 특성 단어 바로 뒤에 알파벳 패턴 */
const PATTERN_TRAIT: Record<EgoScaleId, string> = {
  CP: '비판적 부모(CP)',
  NP: '양육적 부모(NP)',
  A: '성인 자아(A)',
  FC: '자유로운 아이(FC)',
  AC: '순응하는 아이(AC)',
};

const FOCUS: Record<EgoScaleId, { low: string; mid: string; high: string }> = {
  CP: {
    low: '규칙과 책임(CP)이 약해 기준이 흐립니다.',
    mid: '원칙과 책임(CP)을 이 높이로 유지합니다.',
    high: '비판과 통제(CP)가 관계를 누르기 쉽습니다.',
  },
  NP: {
    low: '돌봄과 격려(NP)가 비어 관계가 차갑게 느껴집니다.',
    mid: '배려와 격려(NP)를 이 높이로 유지합니다.',
    high: '과한 챙김(NP)이 상대의 자주성을 줄이기 쉽습니다.',
  },
  A: {
    low: '사실 판단(A)과 계획이 약해 조율이 어렵습니다.',
    mid: '사실과 계획(A)으로 다른 자아를 한 줄씩 정리합니다.',
    high: '성인 자아(A)가 머리로 먼저 결론을 내려, 내 기분과 상대 마음을 놓치기 쉽습니다.',
  },
  FC: {
    low: '표현과 즐거움(FC)이 닫혀 위축이 큽니다.',
    mid: '자발적인 표현(FC)을 이 높이로 유지합니다.',
    high: '충동과 즉흥(FC)이 약속과 관계를 밀치기 쉽습니다.',
  },
  AC: {
    low: '협력과 경청(AC)이 약해 관계가 잘 이어지지 않습니다.',
    mid: '협력과 경청(AC)을 이 높이로 유지합니다.',
    high: '죄책과 과한 맞춤(AC)이 자기 욕구를 묶기 쉽습니다.',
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

type Band = 'low' | 'ok' | 'high';

function bandOf(stage: number): Band {
  if (isDeficitStage(stage)) return 'low';
  if (isExcessStage(stage)) return 'high';
  return 'ok';
}

function pairInfluence(leftId: EgoScaleId, leftStage: number, rightId: EgoScaleId, rightStage: number): {
  influence: string;
  counsel: string;
  attention: boolean;
} {
  const left = bandOf(leftStage);
  const right = bandOf(rightStage);
  const gap = Math.abs(leftStage - rightStage);
  const higherId = leftStage >= rightStage ? leftId : rightId;
  const bothUrgent = isUrgentRaiseStage(leftStage) && isUrgentRaiseStage(rightStage);

  if (left === 'low' && right === 'low') {
    return {
      influence: bothUrgent
        ? '둘 다 1~2단계라 서로 영향을 주고받을 힘이 약합니다.'
        : '둘 다 부족(1~3단계)이라 서로 영향을 주고받을 힘이 약합니다.',
      counsel: `${PATTERN_TRAIT[leftId]}와 ${PATTERN_TRAIT[rightId]}를 각각 한 단계씩 키웁니다.`,
      attention: true,
    };
  }
  if (left === 'high' && right === 'high') {
    return {
      influence:
        gap === 0
          ? '둘 다 7~9단계라 과한 특성이 서로 이어집니다.'
          : `둘 다 7~9단계이고 차이가 ${gap}단계라, 더 높은 ${PATTERN_TRAIT[higherId]}의 과한 특성이 상대에게 이어집니다.`,
      counsel: `더 높은 ${PATTERN_TRAIT[higherId]}부터 한 단계 내립니다.`,
      attention: true,
    };
  }
  if ((left === 'low' && right === 'high') || (left === 'high' && right === 'low')) {
    const highId = left === 'high' ? leftId : rightId;
    const lowId = left === 'low' ? leftId : rightId;
    return {
      influence: `${PATTERN_TRAIT[highId]}의 과한 특성이 이미 낮은 ${PATTERN_TRAIT[lowId]}를 더 누릅니다.`,
      counsel: `${PATTERN_TRAIT[lowId]}는 한 단계 올리고, ${PATTERN_TRAIT[highId]}는 한 단계 내립니다.`,
      attention: true,
    };
  }
  if (left === 'ok' && right === 'ok') {
    if (gap <= 1) {
      return {
        influence: '둘 다 권장 구간이라 서로의 특징이 크게 흔들리지 않습니다.',
        counsel: '지금 높이를 유지합니다.',
        attention: false,
      };
    }
    return {
      influence: `둘 다 권장 구간이지만 차이가 ${gap}단계라, ${PATTERN_TRAIT[higherId]}의 특징이 관계에서 먼저 보입니다.`,
      counsel: '요청이 있을 때만, 4~6단계 안에서 한 단계씩 맞춥니다.',
      attention: gap >= 3,
    };
  }
  if ((left === 'high' && right === 'ok') || (left === 'ok' && right === 'high')) {
    const okId = left === 'ok' ? leftId : rightId;
    const highId = left === 'high' ? leftId : rightId;
    const okStage = left === 'ok' ? leftStage : rightStage;
    return {
      influence: `관계에서는 ${PATTERN_TRAIT[highId]}의 과한 특성이 먼저 나타나기 쉽습니다.`,
      counsel:
        okStage >= 6
          ? `${PATTERN_TRAIT[highId]}만 한 단계 낮추고, ${PATTERN_TRAIT[okId]}는 권장 구간의 맨 위라 그대로 둡니다. 더 올리면 과잉이 됩니다.`
          : `${PATTERN_TRAIT[highId]}만 한 단계 낮추고, ${PATTERN_TRAIT[okId]}는 권장 구간이라 그대로 둡니다.`,
      attention: true,
    };
  }
  const lowId = left === 'low' ? leftId : rightId;
  const okId = left === 'ok' ? leftId : rightId;
  return {
    influence: `${PATTERN_TRAIT[okId]}는 권장 구간의 특징을 유지하고, ${PATTERN_TRAIT[lowId]}는 에너지가 낮아 위축되기 쉽습니다.`,
    counsel: `${PATTERN_TRAIT[lowId]}를 한 단계 키웁니다. ${PATTERN_TRAIT[okId]}는 권장 구간을 유지합니다.`,
    attention: true,
  };
}

function adultRow(stage: number): CounselPairRow {
  let influence = '성인 자아(A)로 다른 자아를 바꾸기 전에 문제와 목표를 한 줄로 정리하는 자리입니다.';
  let counsel = '성인 자아(A)는 지금 높이로 조율합니다.';
  let attention = false;
  if (isUrgentRaiseStage(stage)) {
    influence = '사실 판단(A)이 매우 낮아 다른 자아를 조율할 힘이 약합니다.';
    counsel = '성인 자아(A)도 한 단계 키우는 것을 먼저 정합니다.';
    attention = true;
  } else if (isDeficitStage(stage)) {
    influence = '성인 자아(A)의 조율은 가능하지만 아직 권장보다 낮습니다.';
    counsel = '성인 자아(A)를 한 단계 올려 권장 구간으로 갑니다.';
    attention = true;
  } else if (isExcessStage(stage)) {
    influence = '성인 자아(A)가 머리로 먼저 결론을 내리면, 내 기분과 상대 마음이 빠지기 쉽습니다.';
    counsel = '결론을 말하기 전에 내 기분 하나, 상대 마음 하나를 말로 꺼낸 다음, 성인 자아(A)는 한 단계만 낮춥니다.';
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
          text: '지금은 1~2단계라 서로 영향을 주고받을 힘이 약합니다. 높낮이 비교보다 낮은 쪽부터 한 단계씩 올리는 실천을 이번 상담의 과제로 정합니다.',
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
        lines: [{ label: pair.stages, text: `${pair.influence} ${pair.counsel}` }],
      });
    }
  }

  if (!musts.length) {
    musts.push({
      title: '권장 구간 유지',
      lines: [
        {
          label: '',
          text: '다섯 자아가 권장(4~6) 안에 있어 이번 상담에서 급히 올릴 자아도, 내릴 자아도 없습니다. 내담자가 원하는 특성만 한 단계 안에서 맞춥니다.',
        },
      ],
    });
  }
  return musts;
}

export function buildPlus243CounselBrief(egogram: readonly EgoOkScaleScore[]): Plus243CounselBrief {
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
  return { scales, pairs, musts: buildMusts(scales, pairs) };
}

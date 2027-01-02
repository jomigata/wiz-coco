/**
 * 2020.04.02 이고그램총합 원고(서은숙) — docs/internal-materials/egogram-manual/source-before-243.txt
 * 9단계(243+플러스) 구간만 사용. 충돌 시 이 모듈 문구가 egogramEnergyStageComments보다 우선.
 */
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  RECOMMENDED_CLIENT_THERAPY_EXAMPLES,
  RECOMMENDED_CLIENT_THERAPY_INSTRUCTION,
  RECOMMENDED_COUNSELOR_TASKS,
  buildFallbackClientTherapyPlaybook,
  shortClientTherapyTitleFromMeasure,
  type ClientTherapyExampleItem,
} from '@/lib/egoOkSelfHelpTherapyRecommended';

export type { ClientTherapyExampleItem };
import type { Plus243Stage, Plus243Tier } from '@/lib/egogram243Plus';
import {
  PLUS243_RECOMMENDED_RANGE_LABEL,
  applyPlus243StageWording,
  formatScaleIdWithExactStage,
  personalizeCounselorTaskLine,
} from '@/lib/egoOkPlus243StageWording';
import {
  formatCurrentStageLeadIn,
  isPlus243RecommendedStage,
  plus243StageBand,
  rawScoreToPlus243Tier,
} from '@/lib/egogram243Plus';
import { egogramNegativeBandForScale, type EgogramNegativeBand } from '@/lib/egoOkEgogramPolarity';
import {
  describeStatusBothDeficitRaiseLine,
  describeStatusDeficitRaisePriorityTail,
  describeStatusDeficitRaiseRecommendTail,
  describeStatusExcessLowerRecommendTail,
  describeStatusRecommendedEnergyMicroAdjust,
  describeStatusScaleEnergyRaiseLine,
} from '@/lib/egoOkPolarityPlus243Adjust';

export type ManualInsightRole = 'peak' | 'low' | 'inRange' | 'offRange';

export type ManualNineStageBlock = {
  /** 상담자용 한 줄 특징 */
  trait: string;
  strengths: string[];
  cautions: string[];
  /** 에너지를 키울 때(1~3단계·최저) */
  raiseMeasures: string[];
  /** 에너지를 낮출 때(7~9단계·최고) */
  lowerMeasures: string[];
};

type BandKey = 'deficit' | 'normal' | 'excess';

const CP: Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>> = {
  deficit: {
    trait: 'CP가 낮으면 관용적·느슨·무절제로 보일 수 있고, 규범·도덕·가치관을 자신과 타인에게 잘 요구하지 않습니다.',
    strengths: [
      '틀에 얽매이지 않고 유연하게 관계를 맺을 여지가 있습니다.',
      '지나친 통제 없이 분위기를 부드럽게 만드는 면이 있습니다.',
    ],
    cautions: [
      '사회생활에서 신뢰받기 어렵거나, 중요한 일을 ‘구렁이 담넘어 가듯’ 흐릿하게 처리한다는 인상을 줄 수 있습니다.',
      'CP가 낮고 FC가 높으면 감정대로 행동해 주변을 긴장시키기 쉽습니다.',
    ],
  },
  normal: {
    trait: 'CP가 권장 구간(4~6단계)을 넘어 높아지면 이상·양심·책임·권위적 특성이 강해져 상대에게 안정감을 주기도 합니다.',
    strengths: [
      '원칙과 책임감을 바탕으로 일을 끝까지 해내려는 태도가 있습니다.',
      '규칙과 질서를 지키려는 긍정적 CP 면이 드러납니다.',
    ],
    cautions: [
      '권위적 태도가 강해지면 상대가 반발하거나 위축될 수 있습니다.',
      '7단계 이상으로 치솟으면 비판·통제 쪽으로 기울기 쉬우니 강도 조절이 필요합니다.',
    ],
  },
  excess: {
    trait: 'CP가 지나치면 자기·타인에게 엄격한 주장을 강요하고 비판적이며, 상대의 말을 잘 듣지 않으므로 6단계 방향으로 강도를 낮춤이 필요합니다.',
    strengths: [
      '사명감·책임감 있는 일에 몰입해 나태함을 줄이는 힘이 있습니다.',
      '정해진 규칙과 약속을 지키려는 면이 뚜렷합니다.',
    ],
    cautions: [
      '상대는 위축되어 말을 하지 않게 되고, 관계가 경직될 수 있습니다.',
      'CP·AC가 함께 높으면 참다가 한때 반응이 터질 수 있습니다.',
    ],
  },
};

const NP: Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>> = {
  deficit: {
    trait: 'NP가 낮으면 냉정·인정미 부족·방임적으로 보이며, 자기 자신에게도 해당됩니다.',
    strengths: ['감정에 휘둘리지 않고 거리를 두는 판단을 할 수 있습니다.'],
    cautions: [
      'CP가 높은데 NP가 낮으면 엄격하고 여유·유연성이 없어 보일 수 있습니다.',
      '돌봄·격려·헌신이 부족해 관계가 메마르게 느껴질 수 있습니다.',
    ],
  },
  normal: {
    trait: 'NP가 권장구간으로 모성적·온화하고, 돕고 동정하는 경향이 있습니다.',
    strengths: [
      '타인을 배려하고 공감하며, 관계를 따뜻하게 유지하려 합니다.',
      '도움 요청에 응하며 협력 분위기를 만듭니다.',
    ],
    cautions: ['과보호·과잉개입으로 넘어가지 않도록 선을 두는 연습이 필요합니다.'],
  },
  excess: {
    trait: 'NP가 지나치면 과보호·과잉개입이 되어 상대의 자주성·자립성을 빼앗기 쉬우므로 6단계 방향으로 강도를 낮춤이 필요합니다.',
    strengths: ['적을 만들지 않고 헌신적으로 돕는다는 평가를 받기 쉽습니다.'],
    cautions: [
      '상대는 의존하게 되거나, 반항·거리두기로 이어질 수 있습니다.',
      '자녀·아랫사람을 너무 무르게 대해 낙오를 만들 수 있습니다.',
    ],
  },
};

const A: Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>> = {
  deficit: {
    trait: 'A가 낮으면 정확한 판단·계획이 어렵고, 그때그때 생각나는 대로 행동해 일관성이 떨어질 수 있습니다.',
    strengths: ['즉흥적·감정적 반응으로 분위기를 빠르게 바꿀 수 있습니다.'],
    cautions: [
      '신뢰를 받기 어렵고, 상대는 지성적인 교류를 피하려 할 수 있습니다.',
      '매사 주관적 처리로 갈등이 커질 수 있습니다.',
    ],
  },
  normal: {
    trait: 'A가 권장 구간(4~6단계)을 넘어 높아지면 이성·합리·냉정·결단이 강하고 계획적으로 일을 처리합니다.',
    strengths: [
      '경청하고 사실을 모아 문제 해결로 연결합니다.',
      '감정적 꾸중보다 이해 가능한 태도를 취합니다.',
    ],
    cautions: ['7단계 이상이면 감정·관계 쪽 배려가 줄어들 수 있으니 균형을 봅니다.'],
  },
  excess: {
    trait: 'A가 지나치면 무감정·기계적으로 보여 상대에게 차갑게 느껴지므로 6단계 방향으로 강도를 낮춤이 필요합니다.',
    strengths: ['업무·의사결정에서 논리와 효율을 중시합니다.'],
    cautions: [
      'FC가 낮으면 일 중독·회사인간처럼 보일 수 있습니다.',
      '물질·성과만능주의에 빠지면 관계 만족이 떨어질 수 있습니다.',
    ],
  },
};

const FC: Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>> = {
  deficit: {
    trait: 'FC가 낮으면 놀이·여행 등을 적극 즐기지 않고, 생활이 폐쇄적으로 느껴질 수 있습니다.',
    strengths: ['차분하고 변화가 적은 일에서 인내력·집중이 발휘되기 쉽습니다.'],
    cautions: [
      'AC·CP가 높으면 약한 FC의 자발·유희·감정 표현은 더 줄어들고, 억압·불평·음주·화풀이 등의 스트레스 표현이 더 나타날 수 있습니다.',
      '1~2단계처럼 매우 낮을 때는 치료·상담이 필요한 경우가 많다는 임상 참고가 있습니다.',
    ],
  },
  normal: {
    trait: 'FC가 중심을 넘으면 자발·적극·창조·직감이 강하고 희노애락을 솔직히 표현합니다.',
    strengths: [
      '개방적 태도로 주변에 즐거움을 줍니다.',
      '새로운 시도·창의적 과제에 기여합니다.',
    ],
    cautions: ['7단계 이상으로 가면 충동·자기중심 쪽을 의식적으로 조절합니다.'],
  },
  excess: {
    trait: 'FC가 지나치면 충동·자기중심·무책임·제멋대로로 보이므로 6단계 방향으로 강도를 낮춤이 필요합니다.',
    strengths: ['호기심·놀이 근성·창조적 일에 대한 희망이 큽니다.'],
    cautions: [
      '일상에서 풍파가 잦을 수 있고, 약속·규칙 경시로 신뢰가 떨어질 수 있습니다.',
      '사회성·협조 측면에서 ‘개구쟁이·자기도취’ 인상을 줄 수 있습니다.',
    ],
  },
};

const AC: Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>> = {
  deficit: {
    trait: 'AC가 낮으면 자기중심적 면이 강하고, FC가 높으면 자유방종으로 보일 수 있습니다.',
    strengths: ['자기 주장·독립적 판단을 내세우는 면이 있습니다.'],
    cautions: [
      '인간관계가 뜻대로 되지 않을 때가 많고, 사회성 측면에서 떳떳하지 않다는 평가를 받을 수 있습니다.',
      '급진·광신적 태도와 겹칠 수 있습니다.',
    ],
  },
  normal: {
    trait: 'AC가 중심을 넘으면 순응·타협·협조가 강하고, 타인 기대에 눈치보거나 맞추려 감정을 억압하기도 합니다.',
    strengths: [
      '경청·배려·규칙 준수로 팀·가정 조율에 기여합니다.',
      '상대 눈치를 살피며 관계를 유지하려 합니다.',
    ],
    cautions: ['욕구불만·불안이 쌓이지 않도록 표현 통로를 마련합니다.'],
  },
  excess: {
    trait: 'AC가 지나치면 죄책감·자기속박·자기비하·열등감·적개심을 삼키기 쉬우므로 6단계 방향으로 강도를 낮춤이 필요합니다.',
    strengths: ['갈등을 피하고 ‘착한 아이’ 역할로 관계를 유지하려 합니다.'],
    cautions: [
      '과민·불평·스트레스 누적, 때로는 급격한 반응으로 이어질 수 있습니다.',
      '강한 세계에 깊이 들어가면 환상·회피가 커질 수 있어 주변 지지가 필요합니다.',
    ],
  },
};

const SCALE_BLOCKS: Record<EgoScaleId, Record<BandKey, Omit<ManualNineStageBlock, 'raiseMeasures' | 'lowerMeasures'>>> = {
  CP,
  NP,
  A,
  FC,
  AC,
};

/** 권장(4~6) 단계 — 7단계 이상 부정 특성 없이 현재 구간 강점만 (상담 순서·자율치료 요약) */
const RECOMMENDED_STAGE_TRAIT: Record<EgoScaleId, string> = {
  CP: 'CP가 권장구간으로 원칙·책임을 지키며, 규칙과 질서에 기여하는 경향이 있습니다.',
  NP: 'NP가 권장구간으로 모성적·온화하고, 돕고 동정하는 경향이 있습니다.',
  A: 'A가 권장구간으로 이성·합리로 사실을 모아 계획하고 판단하는 경향이 있습니다.',
  FC: 'FC가 권장구간으로 자발적 표현과 창의·즐거움을 나누는 경향이 있습니다.',
  AC: 'AC가 권장구간으로 순응·협조와 경청으로 관계를 맞추는 경향이 있습니다.',
};

const RAISE_MEASURES: Record<EgoScaleId, string[]> = {
  CP: [
    '두 개의 의자요법으로 역할 교환·역지사지 통찰을 연습합니다.',
    '비판적 논평·해설요법으로 방어 벽을 세우고 자기 돌봄 책임을 인식합니다.',
    '베개 두들기기 등 CP를 몸으로 표현하는, 무리하지 않는 연습을 합니다.',
    '리더십·운전 등 자기주장·책임 연습을 단계적으로 합니다.',
    '『나는 …라고 생각한다』『…은 옳다/싫다』 등 원칙·거절·선 긋기 언어를 연습합니다.',
  ],
  NP: [
    '껴안기·동정적 눈짓 등 스킨십과 격려를 계획적으로 늘립니다.',
    '감수성 훈련·게슈탈트·자원봉사로 타인 돌봄을 실천합니다.',
    '플러스 스트로크·칭찬 플랜을 짜서 NP를 양성합니다.',
    '요리·작은 선물 등 타인을 위한 서비스를 의식적으로 합니다.',
    '상대 기분·감정을 인정하는 말(『정말 …하고 싶으셨죠』)을 사용합니다.',
  ],
  A: [
    '외계인(ET) 선언 등 제3자 관찰로 사태를 객관화합니다.',
    '말·행동 전 1~10 헤아리기 등 시간적 여유를 둡니다.',
    '메모·기록·몰래 카메라 상상으로 주의력을 기울입니다.',
    '바둑·장기, 지명 반론자 등 논리·전체 검토 연습을 합니다.',
    '5W1H·『…라는 말씀입니까?』 확인으로 사실 검증을 합니다.',
  ],
  FC: [
    '배꼽·내복·동물 농장 등 유머·상상 연습으로 웃음을 회복합니다.',
    '머리 기울이기·자유 연상·동요·신비 체험으로 자발성을 자극합니다.',
    '금지 해제·이벤트·유머 플랜으로 즐거움을 계획합니다.',
    '『재미있네요』『함께 끼워 주세요』 등 FC 활성화 언어를 씁니다.',
    '예술·오락·짧은 공상을 즐기며 밝은 면을 보려 합니다.',
  ],
  AC: [
    '타인 기대 부응·타협·공감적 인지로 협력·순응을 연습합니다.',
    '상대 기분 파악(드라마 공감 등)·경청·맞장구로 AC를 키웁니다.',
    '『괜찮습니다』『미안합니다』『어떻게 해드릴까요』 등 배려 언어를 씁니다.',
    '애정·칭찬 스트로크 수용 허가로 독단성을 완화합니다.',
    '죄의식·감수성을 통해 타인 감정에 상처를 주지 않도록 합니다.',
  ],
};

const LOWER_MEASURES: Record<EgoScaleId, string[]> = {
  CP: [
    '즉석 질책·손가락질·명령조를 줄이고, 먼저 경청·확인 질문을 합니다.',
    '『그 까지것 아무려면 어때』『의견을 말해 봤자…』 같은 회피·무책임 패턴을 줄입니다.',
    '과잉 보호·침묵·걱정만 하는 태도 대신, 분명한 기대와 피드백을 균형 있게 줍니다.',
    '두 의자요법으로 상대 입장을 먼저 말해 보며 비판 강도를 낮춥니다.',
    '권장구간을 목표로 CP 에너지를 한 단계씩 조절합니다.',
  ],
  NP: [
    '『확실히 하세요』『무슨 짓을』 등 압박·비판 언어를 줄입니다.',
    '도움 거절 연습·역할 분담으로 과보호·과잉개입을 낮춥니다.',
    '상대가 스스로 해낼 수 있는 일에는 개입을 줄이고 칭찬만 합니다.',
    '감점주의·실수 찾기 대신 장점·노력에 플러스 스트로크를 줍니다.',
    '권장구간을 유지하며 NP를 한 단계 낮추는 것을 목표로 합니다.',
  ],
  A: [
    '『모르겠습니다』『Yes, but』 즉답·변명 패턴을 줄이고 감정 반응 전 휴지를 둡니다.',
    '상대 말을 끝까지 듣고, 감정 라벨링(『화가 나셨군요』)을 추가합니다.',
    '명상·요가·단전호호흡 등 긴장 이완으로 냉정함만 남지 않게 합니다.',
    '일 외 여가·FC 활동을 일정에 넣어 ‘컴퓨터 인간’ 인상을 완화합니다.',
    '7단계 이상이면 6단계(권장) 쪽으로 에너지를 한 단계씩 낮추는 것을 목표로 합니다.',
  ],
  FC: [
    '『하기 싫어』『지루해』『우울해』 등 FC 저하 언어·수동 태도를 줄입니다.',
    '약속·시간·규칙을 작은 것부터 지켜 충동·제멋대로를 조절합니다.',
    '즐거운 활동 후에도 타인 기대·AC 쪽 배려 한 줄을 덧붙입니다.',
    '라켓 감정에 오래 머무르지 않고, 짧은 공상·유머로 전환합니다.',
    '9단계에서 8→7→6단계로 인접 계단만 목표로 낮춥니다.',
  ],
  AC: [
    '『멋대로 해』, 『손해 본다』 등 AC 억압·독단 언어를 줄입니다.',
    '방약무인·완고·타인 감정 무시 태도를 줄이고, 잘못을 시인합니다.',
    '과한 자기비하·『어차피 나 같은 것은』 말 대신 구체적 요청을 연습합니다.',
    '불평만 쌓지 않고, 선 긋기·거절을 A(어른) 자아로 문장화합니다.',
    '7단계 이상 AC는 6단계 권장 구간을 향해 표현·자기주장 균형을 맞춥니다.',
  ],
};

function bandKey(stage: Plus243Stage): BandKey {
  return plus243StageBand(stage);
}

function stageIntensityNote(tier: Plus243Tier): string {
  return formatCurrentStageLeadIn(tier);
}

/** 척도별 243+ 단계 맵 — 상대 비교 문장 보정용 */
export type EgogramStageMap = Partial<Record<EgoScaleId, Plus243Stage>>;

export function isDeficitStage(stage: number): boolean {
  return stage >= 1 && stage <= 3;
}

export function isExcessStage(stage: number): boolean {
  return stage >= 7;
}

/**
 * 규정: 5단계 이하 자아에는 「과잉」 뉘앙스 단어(과잉·낮추는 실천 등)를 쓰지 않는다.
 * 과잉(7~9)으로만 낮추기·과잉 표현을 허용한다.
 */
export function mayUseExcessWording(stage: number): boolean {
  return stage >= 7;
}

/**
 * 규정: 1~2단계는 급선무가 「에너지를 한 단계씩 올리는 것」이다.
 * (서로 영향을 주고 힘이 약하므로 유지·낮추기보다 키우기가 우선)
 */
export function isUrgentRaiseStage(stage: number): boolean {
  return stage >= 1 && stage <= 2;
}

export function stagesFromEgogram(egogram: readonly EgoOkScaleScore[]): EgogramStageMap {
  const map: EgogramStageMap = {};
  for (const scale of egogram) {
    map[scale.id] = rawScoreToPlus243Tier(scale.raw).stage;
  }
  return map;
}

/**
 * 규정: 비교 대상 척도가 모두 부족(1~3단계)이면 높낮이 비교 대신
 * 「서로 영향을 주고받을 힘이 약하므로 먼저 한 단계씩 키운다」를 쓴다.
 * 관련: mayUseExcessWording(≤5에 과잉 금지) · isUrgentRaiseStage(≤2는 키우기 급선무)
 */
export function bothDeficitRaisePriorityLine(
  leftId: EgoScaleId,
  rightId: EgoScaleId,
  focusStage: Plus243Stage = 2,
  negativeBand?: EgogramNegativeBand,
): string {
  return describeStatusBothDeficitRaiseLine(leftId, rightId, focusStage, negativeBand);
}

function stageBandPlainKo(stage: number): string {
  if (isDeficitStage(stage)) return '낮은 편';
  if (isExcessStage(stage)) return '높은 편';
  return '권장 구간';
}

const SCALE_KO: Record<EgoScaleId, string> = {
  CP: '비판적 부모(CP)',
  NP: '양육적 부모(NP)',
  A: '어른(A)',
  FC: '자유로운 아이(FC)',
  AC: '순응하는 아이(AC)',
};

/**
 * 지금 상태 문안 — 교차 척도 주의 (규정: docs/internal-materials/ego-ok/scale-status-cross-caution-ko.md)
 * - 탭(focus) 자아의 실제 단계만 중심으로 쓴다.
 * - 상대 척도가 권장(4~6)이면 단계·「권장 구간」을 굳이 나열하지 않는다.
 * - 검사 결과에 없는 패턴(「~보다」「가정 비교」)은 넣지 않는다.
 */

/** CP 과잉 주의 「CP·AC 함께 높음」— 실제 CP·AC 단계로만 설명 */
function cpAcTogetherHighCautionLine(stages: EgogramStageMap, originalLine: string): string {
  const cp = stages.CP;
  const ac = stages.AC;
  if (cp == null || ac == null) return originalLine;
  if (isExcessStage(cp)) {
    if (isPlus243RecommendedStage(ac)) {
      return (
        `비판적 부모(CP)는 ${cp}단계로 높습니다. ` +
        `지금은 CP 쪽 비판·통제가 과하게 실리는 패턴에 해당합니다.`
      );
    }
    if (isDeficitStage(ac)) {
      return (
        `비판적 부모(CP)는 ${cp}단계로 높고, 순응하는 아이(AC)는 ${ac}단계(${stageBandPlainKo(ac)})입니다. ` +
        `지금은 CP 쪽 비판·통제가 관계에서 더 잘 드러나는 편입니다.`
      );
    }
    return (
      `비판적 부모(CP)는 ${cp}단계로 높습니다. ` +
      `지금은 CP 쪽 비판·통제가 과하게 실리는 패턴에 해당합니다.`
    );
  }
  return '';
}

function npDeficitCpCautionLine(
  stages: EgogramStageMap,
  focusId?: EgoScaleId,
  negativeBand?: EgogramNegativeBand,
): string {
  const cp = stages.CP;
  const np = stages.NP;
  if (np == null || !isDeficitStage(np)) return '';
  if (cp != null && isExcessStage(cp)) {
    return (
      `${SCALE_KO.NP}는 ${np}단계로 낮고, ${SCALE_KO.CP}는 ${cp}단계로 높습니다. ` +
      `엄격하고 여유·유연성이 없어 보일 수 있습니다.`
    );
  }
  if (cp != null && isDeficitStage(cp)) {
    const focusStage = focusId === 'CP' ? cp : np;
    return bothDeficitRaisePriorityLine('CP', 'NP', focusStage, negativeBand);
  }
  return `${SCALE_KO.NP}는 ${np}단계로 낮습니다. ${describeStatusScaleEnergyRaiseLine('NP', np, negativeBand)}`;
}

function cpDeficitFcCautionLine(
  stages: EgogramStageMap,
  focusId?: EgoScaleId,
  negativeBand?: EgogramNegativeBand,
): string {
  const cp = stages.CP;
  const fc = stages.FC;
  if (cp == null || !isDeficitStage(cp)) return '';
  if (fc != null && isExcessStage(fc)) {
    return (
      `${SCALE_KO.CP}는 ${cp}단계로 낮고, ${SCALE_KO.FC}는 ${fc}단계로 높습니다. ` +
      `감정대로 행동해 주변이 긴장하기 쉬운 조합입니다.`
    );
  }
  if (fc != null && isDeficitStage(fc)) {
    const focusStage = focusId === 'FC' ? fc : cp;
    return bothDeficitRaisePriorityLine('CP', 'FC', focusStage, negativeBand);
  }
  return `${SCALE_KO.CP}는 ${cp}단계로 낮습니다. ${describeStatusScaleEnergyRaiseLine('CP', cp, negativeBand)}`;
}

function fcDeficitCpAcCautionLine(
  stages: EgogramStageMap,
  originalLine: string,
  focusId?: EgoScaleId,
  negativeBand?: EgogramNegativeBand,
): string {
  const fc = stages.FC;
  const cp = stages.CP;
  const ac = stages.AC;
  if (fc == null || !isDeficitStage(fc)) return originalLine;
  const cpHigh = cp != null && isExcessStage(cp);
  const acHigh = ac != null && isExcessStage(ac);
  if (cpHigh && acHigh) {
    return (
      `${SCALE_KO.CP}는 ${cp}단계, ${SCALE_KO.AC}는 ${ac}단계로 둘 다 높고, ${SCALE_KO.FC}는 ${fc}단계로 낮습니다. ` +
      `CP·AC가 함께 높을 때 FC 쪽 자발·표현이 더 줄고, 억압·스트레스 표현이 늘 수 있습니다.`
    );
  }
  if (cpHigh) {
    return `${SCALE_KO.FC}는 ${fc}단계로 낮습니다. CP가 ${cp}단계로 높아 자발·표현이 더 줄어들 수 있습니다.`;
  }
  if (acHigh) {
    return `${SCALE_KO.FC}는 ${fc}단계로 낮습니다. AC가 ${ac}단계로 높아 맞추기·억압이 FC 표현을 더 누를 수 있습니다.`;
  }
  if (cp != null && isDeficitStage(cp) && ac != null && isDeficitStage(ac)) {
    return (
      'FC·AC·CP 에너지가 모두 낮은 편입니다. 서로 영향을 주고받을 힘이 약하므로, ' +
      describeStatusDeficitRaisePriorityTail(fc, negativeBand)
    );
  }
  if ((cp != null && isDeficitStage(cp)) || (ac != null && isDeficitStage(ac))) {
    const peer: EgoScaleId = cp != null && isDeficitStage(cp) ? 'CP' : 'AC';
    const peerStage = (peer === 'CP' ? cp : ac)!;
    return bothDeficitRaisePriorityLine('FC', peer, focusId === peer ? peerStage : fc, negativeBand);
  }
  return `${SCALE_KO.FC}는 ${fc}단계로 낮습니다. ${describeStatusScaleEnergyRaiseLine('FC', fc, negativeBand)}`;
}

function acDeficitFcTraitLine(
  stages: EgogramStageMap,
  focusId?: EgoScaleId,
  negativeBand?: EgogramNegativeBand,
): string {
  const ac = stages.AC;
  const fc = stages.FC;
  if (ac == null || !isDeficitStage(ac)) return '';
  if (fc != null && isExcessStage(fc)) {
    return (
      `${SCALE_KO.AC}는 ${ac}단계로 낮고, ${SCALE_KO.FC}는 ${fc}단계로 높습니다. ` +
      `자기중심적이거나 자유방종으로 보일 수 있습니다.`
    );
  }
  if (fc != null && isDeficitStage(fc)) {
    return bothDeficitRaisePriorityLine('AC', 'FC', focusId === 'FC' ? fc : ac, negativeBand);
  }
  return (
    `${SCALE_KO.AC}는 ${ac}단계로 낮습니다. 자기중심적으로 보일 수 있으니 ` +
    `${describeStatusScaleEnergyRaiseLine('AC', ac, negativeBand)}`
  );
}

function aExcessFcCautionLine(stages: EgogramStageMap): string {
  const a = stages.A;
  const fc = stages.FC;
  if (a == null || !isExcessStage(a)) return '';
  if (fc != null && isDeficitStage(fc)) {
    return '어른(A)가 높고 FC가 낮을 때 일에만 몰입하는 경향을 함께 살펴보세요.';
  }
  return '어른(A)가 과할 때는 감정·관계 배려 균형을 함께 살펴보세요.';
}

/** 상대 척도 가정(높다/낮다)이 실제 단계와 어긋나는 문장을 규정에 맞게 고친다. */
export function adaptCrossScaleCautionLines(
  lines: readonly string[],
  stages?: EgogramStageMap,
  focusId?: EgoScaleId,
  negativeBand?: EgogramNegativeBand,
): string[] {
  if (!stages) return [...lines];
  return lines.map((line) => {
    if (line.includes('CP가 높은데 NP가 낮으면')) {
      const adapted = npDeficitCpCautionLine(stages, focusId, negativeBand);
      if (adapted) return adapted;
    }
    if (line.includes('CP가 낮고 FC가 높으면')) {
      const adapted = cpDeficitFcCautionLine(stages, focusId, negativeBand);
      if (adapted) return adapted;
    }
    if (line.includes('AC·CP가 높으면 약한 FC')) {
      return fcDeficitCpAcCautionLine(stages, line, focusId, negativeBand);
    }
    if (line.includes('AC가 낮으면') && line.includes('FC가 높으면') && line.includes('자유방종')) {
      const adapted = acDeficitFcTraitLine(stages, focusId, negativeBand);
      if (adapted) return adapted;
    }
    if (line.includes('AC가 낮으면') && line.includes('FC가 높으면')) {
      const ac = stages.AC;
      const fc = stages.FC;
      if (ac != null && fc != null && isDeficitStage(ac) && isDeficitStage(fc)) {
        return bothDeficitRaisePriorityLine('AC', 'FC', focusId === 'FC' ? fc : ac, negativeBand);
      }
      if (ac != null && isDeficitStage(ac) && fc != null && !isExcessStage(fc)) {
        return `${SCALE_KO.AC}는 ${ac}단계로 낮습니다. ${describeStatusScaleEnergyRaiseLine('AC', ac, negativeBand)}`;
      }
    }
    if (line.includes('FC가 낮으면 일 중독')) {
      const adapted = aExcessFcCautionLine(stages);
      if (adapted) return adapted;
    }
    if (line.includes('CP·AC가 함께 높으면')) {
      return cpAcTogetherHighCautionLine(stages, line);
    }
    return line;
  }).filter((line) => line.trim().length > 0);
}

/**
 * 243+ · 자율치료 · 이고 탭 공통 — 단계만 사용(점수 없음).
 * - 권장(4~6): 유지 장점 + 4·5·6 내부 이동은 유지 권장 + 벗어날 때만 주의
 * - 권장 밖: 과·부족 설명 + 한 단계 이동 후에도 밖이면 회복 방법
 * - stages가 있으면 상대 비교 주의문을 실제 단계에 맞게 보정
 */
export function buildPlus243StageGuidance(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  stages?: EgogramStageMap,
  negativeBand?: EgogramNegativeBand,
): string[] {
  const lines: string[] = [];
  const block = getManualNineStageBlock(scaleId, stage);
  const prev = (stage - 1) as Plus243Stage;
  const next = (stage + 1) as Plus243Stage;
  const head = `${scaleId} ·`;
  const adaptedCautions = adaptCrossScaleCautionLines(block.cautions, stages, scaleId, negativeBand);

  const rec = PLUS243_RECOMMENDED_RANGE_LABEL;
  if (isPlus243RecommendedStage(stage)) {
    const strengthText = block.strengths.filter(Boolean).slice(0, 2).join(' ');
    const micro = describeStatusRecommendedEnergyMicroAdjust(negativeBand);
    lines.push(
      `${head} 지금 ${stage}단계를 유지하는 것이 좋습니다 (${rec}). ${strengthText} ${micro}`,
    );
    if (prev === 3) {
      const b = getManualNineStageBlock(scaleId, 3);
      const downs = adaptCrossScaleCautionLines(b.cautions, stages, scaleId, negativeBand)
        .filter(Boolean)
        .slice(0, 2)
        .join(' ');
      lines.push(
        `${head} 주의: 한 단계 내려 3단계 (부족)가 되면 ${rec}을 벗어납니다. ${downs || b.trait}`,
      );
    }
    if (next === 7) {
      const b = getManualNineStageBlock(scaleId, 7);
      const downs = adaptCrossScaleCautionLines(b.cautions, stages, scaleId, negativeBand)
        .filter(Boolean)
        .slice(0, 2)
        .join(' ');
      lines.push(
        `${head} 주의: 한 단계 올려 7단계 (과잉)가 되면 ${rec}을 벗어납니다. ${downs || b.trait}`,
      );
    }
    return lines;
  }

  if (stage <= 3) {
    const lack =
      stage === 1
        ? '에너지가 매우 부족한 편입니다.'
        : stage === 2
          ? '에너지가 꽤 부족한 편입니다.'
          : '에너지가 부족한 편입니다.';
    lines.push(`${head} 현재 ${stage}단계 (부족)입니다. ${lack} ${adaptedCautions[0] ?? block.trait}`);
    if (isPlus243RecommendedStage(next)) {
      const b4 = getManualNineStageBlock(scaleId, next);
      const tail = describeStatusDeficitRaiseRecommendTail(
        scaleId,
        stage,
        next,
        b4.strengths[0] ?? b4.trait,
        negativeBand,
      );
      lines.push(`${head} 권장: ${tail}`);
    } else {
      lines.push(
        `${head} 권장: 한 단계 올려도 아직 부족 구간일 수 있습니다. 조금씩 ${rec}을 향해 가세요.`,
      );
      for (const measure of block.raiseMeasures.slice(0, 3)) {
        lines.push(`• ${measure}`);
      }
    }
    return lines;
  }

  if (stage >= 7) {
    const heavy =
      stage >= 9 ? '에너지가 매우 과한 편입니다.' : stage === 8 ? '에너지가 꽤 과한 편입니다.' : '에너지가 과한 편입니다.';
    lines.push(
      `${head} 현재 ${stage}단계 (과잉)입니다. ${heavy} ${adaptedCautions.filter(Boolean).slice(0, 2).join(' ')}`,
    );
    if (isPlus243RecommendedStage(prev)) {
      const b6 = getManualNineStageBlock(scaleId, prev);
      const tail = describeStatusExcessLowerRecommendTail(
        scaleId,
        stage,
        prev,
        b6.strengths[0] ?? b6.trait,
        negativeBand,
      );
      lines.push(`${head} 권장: ${tail}`);
    } else {
      lines.push(
        `${head} 권장: 한 단계 내려도 아직 과잉일 수 있습니다. 조금씩 ${rec}을 향해 가세요.`,
      );
      for (const measure of block.lowerMeasures.slice(0, 3)) {
        lines.push(`• ${measure}`);
      }
    }
    if (stage < 9 && next <= 9) {
      const bNext = getManualNineStageBlock(scaleId, next);
      const nextCaution =
        adaptCrossScaleCautionLines(bNext.cautions, stages, scaleId)[0] ?? bNext.trait;
      lines.push(
        `${head} 주의: 한 단계 더 올리면 ${next}단계로 과잉이 더 커집니다. ${nextCaution}`,
      );
    }
    if (scaleId === 'CP' && stages) {
      const ac = stages.AC;
      if (ac != null && isExcessStage(stage) && isExcessStage(ac)) {
        lines.push(
          `${head} 주의: CP·AC가 함께 과잉이면 비판·맞춤이 겹쳐, 참다가 한때 감정·반응이 크게 터질 수 있습니다.`,
        );
      }
    }
    return lines;
  }

  return lines;
}

/**
 * FC↔AC — AC(순응) 쪽 점수·단계가 더 높을 때 상담 설명 한 줄.
 * AC가 권장(4~6)이고 FC가 부족(1~3)이면 FC 키우기·AC 유지(C–B–A와 `buildEgogramPairInfluence` 일치).
 */
export function buildFcAcCounselorLineWhenAcHigher(
  acSt: Plus243Stage,
  fcSt: Plus243Stage,
): string {
  const head = `FC↔AC: AC ${acSt}단계가 FC ${fcSt}단계보다 높습니다. 순응이 높으면 자유·표현이 상대적으로 약해 보일 수 있음을 설명합니다.`;
  const fcTask = 'FC 쪽 자율치료(유머·작은 즐거움)를 설명·과제화합니다.';

  if (isDeficitStage(fcSt) && isPlus243RecommendedStage(acSt)) {
    return `${head} ${fcTask} FC는 낮은 편이므로 한 단계 키우는 것을 우선합니다. AC는 권장구간이라 단계 변화없이, 지금 수준을 유지합니다.`;
  }
  if (isDeficitStage(fcSt) && isExcessStage(acSt)) {
    return `${head} ${fcTask} FC도 함께 한 단계 키우고, AC는 ${acSt}단계로 과한 편이므로 한 단계 조절합니다.`;
  }
  if (isPlus243RecommendedStage(fcSt) && isPlus243RecommendedStage(acSt)) {
    const gap = acSt - fcSt;
    if (gap >= 2) {
      return `${head} ${fcTask} 둘 다 권장구간이지만 차이가 있으므로, AC를 내리기보다 FC를 한 단계 보강하거나 4~6단계 안에서 맞추는 방향을 봅니다.`;
    }
    return `${head} ${fcTask} 둘 다 권장구간에 가깝습니다. AC는 유지합니다.`;
  }
  if (isExcessStage(acSt)) {
    return `${head} ${fcTask} AC 과순응·자기억압이 과하면 한 단계 조절합니다.`;
  }
  if (isPlus243RecommendedStage(acSt) && !isDeficitStage(fcSt)) {
    return `${head} ${fcTask} AC는 권장구간이므로 급히 내리지 않고, FC 쪽을 한 단계 보강하는 방향을 함께 봅니다.`;
  }
  return `${head} ${fcTask} 한쪽만 키우면 다른 쪽이 줄 수 있음을 안내하며 균형을 봅니다.`;
}

function fcAcSessionTaskLineWhenAcHigher(acSt: Plus243Stage, fcSt: Plus243Stage): string {
  if (isDeficitStage(fcSt) && isPlus243RecommendedStage(acSt)) {
    return '수준·과제: FC 자율치료(유머·작은 즐거움) 1개 — FC가 낮은 편이면 한 단계 키우기를 우선합니다. AC는 권장구간이라 단계 변화없이, 지금 수준을 유지합니다.';
  }
  if (isExcessStage(acSt)) {
    return '수준·과제: FC 자율치료(유머·작은 즐거움) 1개 + AC 과순응은 한 단계 조절합니다.';
  }
  if (isPlus243RecommendedStage(acSt) && isPlus243RecommendedStage(fcSt)) {
    return '수준·과제: FC 자율치료(유머·작은 즐거움) 1개. AC가 권장구간이면 유지하고, FC를 4~6 안에서 한 단계 보강하는 방향을 봅니다.';
  }
  return '수준·과제: FC 자율치료(유머·작은 즐거움) 1개 + AC가 7단계 이상일 때만 과순응 조절을 봅니다.';
}

/** 상담사용 — CP↔NP, FC↔AC 상대 관계 · A 조율 */
export function buildCounselorPairAndAdultGuidance(egogram: EgoOkScaleScore[]): string[] {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  const cp = byId.CP;
  const np = byId.NP;
  const fc = byId.FC;
  const ac = byId.AC;
  const a = byId.A;
  if (!cp || !np || !fc || !ac || !a) return [];

  const cpSt = rawScoreToPlus243Tier(cp.raw).stage;
  const npSt = rawScoreToPlus243Tier(np.raw).stage;
  const fcSt = rawScoreToPlus243Tier(fc.raw).stage;
  const acSt = rawScoreToPlus243Tier(ac.raw).stage;
  const aSt = rawScoreToPlus243Tier(a.raw).stage;

  const lines: string[] = [];

  if (isDeficitStage(cpSt) && isDeficitStage(npSt)) {
    lines.push(`CP↔NP: ${bothDeficitRaisePriorityLine('CP', 'NP')}`);
  } else if (cp.raw > np.raw) {
    lines.push(
      `CP↔NP: CP ${cpSt}단계가 NP ${npSt}단계보다 높습니다. 한쪽(부모 에너지)이 올라가면 다른 쪽은 상대적으로 줄어들기 쉽다고 설명합니다. 내담자에게 NP 쪽 자율치료(돌봄·격려 말하기)를 과제로 제시하고, CP는 한 단계 낮추는 방향을 함께 정합니다.`,
    );
  } else if (np.raw > cp.raw) {
    lines.push(
      `CP↔NP: NP ${npSt}단계가 CP ${cpSt}단계보다 높습니다. NP가 높을수록 CP(규칙·책임)가 상대적으로 약해 보일 수 있음을 설명합니다. 내담자에게 CP 쪽 자율치료(원칙·거절 말하기)를 과제로 제시합니다. CP 자율치료는 잔소리·비난을 늘리라는 말이 아니라, 이번 주에 한 번만 연습할 거절·원칙 말하기(예: 부담되는 부탁에 「오늘은 어렵습니다」)를 정하는 것입니다. NP는 과보호로 넘어가지 않게 한 걸음 물러서기를 함께 봅니다.`,
    );
  } else {
    lines.push(`CP↔NP: CP·NP 모두 ${cpSt}단계로 같습니다. 부모 에너지 균형은 유지하되, 둘 중 하나만 키우면 다른 쪽이 줄 수 있음을 미리 안내합니다.`);
  }

  if (isDeficitStage(fcSt) && isDeficitStage(acSt)) {
    lines.push(`FC↔AC: ${bothDeficitRaisePriorityLine('FC', 'AC')}`);
  } else if (fc.raw > ac.raw) {
    lines.push(
      `FC↔AC: FC ${fcSt}단계가 AC ${acSt}단계보다 높습니다. 즐거움·표현(FC)과 배려·순응(AC)은 서로 줄고 늘기 쉽다고 설명합니다. AC 쪽 자율치료(경청·타협)를 설명·과제화하고, FC가 과하면 한 단계 내리는 방향을 함께 봅니다.`,
    );
  } else if (ac.raw > fc.raw) {
    lines.push(buildFcAcCounselorLineWhenAcHigher(acSt, fcSt));
  } else {
    lines.push(`FC↔AC: FC·AC 모두 ${fcSt}단계로 같습니다. 아이 에너지 균형은 유지하되, 한쪽만 올리면 다른 쪽이 줄 수 있음을 안내합니다.`);
  }

  const adultBullets = buildCounselorAdultCoordinationPrompts(egogram);
  if (adultBullets.length > 0) {
    const rationale = applyPlus243StageWording(buildCounselorAdultCoordinationRationale(aSt), {
      scaleId: 'A',
      stage: aSt,
    });
    lines.push(`A(어른) ${aSt}단계: ${adultBullets.join(' ')} ${rationale}`);
  }

  return lines.map((line) => applyPlus243StageWording(line));
}

export type CounselFlowPairSessionSection = {
  title: string;
  lines: string[];
};

export type CounselFlowPairCoordinationContent = {
  topic: string;
  sessionIntro: string;
  sections: CounselFlowPairSessionSection[];
  closing: string;
};

function cpNpCounselFlowSection(
  cp: EgoOkScaleScore,
  np: EgoOkScaleScore,
  cpSt: Plus243Stage,
  npSt: Plus243Stage,
): CounselFlowPairSessionSection {
  const title = `CP↔NP · ${formatScaleIdWithExactStage('CP', cpSt)} · ${formatScaleIdWithExactStage('NP', npSt)}`;
  if (isDeficitStage(cpSt) && isDeficitStage(npSt)) {
    return {
      title,
      lines: [
        `해석 설명: ${bothDeficitRaisePriorityLine('CP', 'NP')}`,
        '예시 대화: 최근 일주일에서 「스스로를 책망·규칙 세운 말(CP)」과 「남을 챙기·위로한 말(NP)」을 각각 한 번씩만 떠올려 적어 보게 합니다.',
        '수준·과제: NP는 칭찬·격려 문장 1개, CP는 거절·원칙 문장 1개를 연습 과제로 정합니다(12번 탭 과제와 맞추기).',
      ],
    };
  }
  if (cp.raw > np.raw) {
    return {
      title,
      lines: [
        '해석 설명: CP가 더 높습니다. 비판적 부모(규칙·책임)가 양육적 부모(돌봄)보다 앞서 나오기 쉽다고 설명합니다.',
        '예시 대화: 「원칙·지시를 먼저 했던 장면」과 「먼저 위로·격려했던 장면」을 최근 사례 하나씩 골라 말해 보게 합니다.',
        '수준·과제: NP 자율치료(돌봄·격려 말하기) 1개 + CP 말투를 한 단계만 부드럽게(비난 대신 질문 하나 더)하기로 합의합니다.',
      ],
    };
  }
  if (np.raw > cp.raw) {
    return {
      title,
      lines: [
        '해석 설명: NP가 더 높습니다. 돌봄·걱정이 커지면 CP(원칙·거절)가 상대적으로 약해 보일 수 있음을 설명합니다.',
        '예시 대화: 「남을 너무 챙기다 지친 순간」이 있었는지, 그때 스스로에게 필요한 규칙·거절은 무엇이었는지 묻습니다.',
        '수준·과제: CP 자율치료는 잔소리·비난이 아니라 이번 주 한 번의 거절·원칙 말하기(예: 부담 부탁에 「오늘은 어렵습니다」) 1개를 정합니다. NP는 과보호로 넘어가지 않게 한 걸음 물러서기를 함께 봅니다.',
      ],
    };
  }
  return {
    title,
    lines: [
      `해석 설명: CP·NP가 같은 단계(${cpSt}단계)입니다. 균형은 괜찮지만, 한쪽만 키우면 다른 쪽이 줄 수 있음을 미리 안내합니다.`,
      '예시 대화: 「규칙을 지키려 한 순간(CP)」과 「상대를 배려한 순간(NP)」이 최근에 골고루 있었는지 확인합니다.',
      '수준·과제: 이번 주에 덜 쓴 쪽 에너지를 한 번만 의도적으로 써 보기(작은 행동 1개).',
    ],
  };
}

function fcAcCounselFlowSection(
  fc: EgoOkScaleScore,
  ac: EgoOkScaleScore,
  fcSt: Plus243Stage,
  acSt: Plus243Stage,
): CounselFlowPairSessionSection {
  const title = `FC↔AC · ${formatScaleIdWithExactStage('FC', fcSt)} · ${formatScaleIdWithExactStage('AC', acSt)}`;
  if (isDeficitStage(fcSt) && isDeficitStage(acSt)) {
    return {
      title,
      lines: [
        `해석 설명: ${bothDeficitRaisePriorityLine('FC', 'AC')}`,
        '예시 대화: 「즐겁거나 표현한 순간(FC)」과 「맞추거나 참은 순간(AC)」을 최근 하루 안에서 각각 한 번씩 적어 보게 합니다.',
        '수준·과제: FC는 작은 즐거움·유머 1가지, AC는 경청·타협 1가지를 다음 면담까지 정합니다.',
      ],
    };
  }
  if (fc.raw > ac.raw) {
    return {
      title,
      lines: [
        '해석 설명: FC가 더 높습니다. 즐거움·표현이 배려·순응보다 앞서 나오기 쉽다고 설명합니다.',
        '예시 대화: 「내 마음대로 하고 싶었던 순간」과 「상대 말에 맞춘 순간」을 짝지어 최근 갈등 장면 하나를 이야기하게 합니다.',
        '수준·과제: AC 자율치료(경청·타협) 1개 + FC가 과하면 즉흥 말하기 전에 한 박자 쉬기.',
      ],
    };
  }
  if (ac.raw > fc.raw) {
    return {
      title,
      lines: [
        '해석 설명: AC가 더 높습니다. 맞추기·참기가 크면 자유·표현(FC)이 약해 보일 수 있음을 설명합니다.',
        '예시 대화: 「참았다가 나중에 서운했던 일」이 있는지, 그때 FC(하고 싶었던 말·놀이)는 무엇이었는지 묻습니다.',
        fcAcSessionTaskLineWhenAcHigher(acSt, fcSt),
      ],
    };
  }
  return {
    title,
    lines: [
      `해석 설명: FC·AC가 같은 단계(${fcSt}단계)입니다. 아이 에너지 균형은 유지되나, 한쪽만 키우면 반대쪽이 줄 수 있음을 안내합니다.`,
      '예시 대화: 최근에 「즐겁게 표현한 때」와 「상대를 배려해 맞춘 때」가 고르게 있었는지 짧게 확인합니다.',
      '수준·과제: 이번 주에 덜 쓴 쪽을 의도적으로 한 번만 써 보기(5분 놀이 또는 한마디 타협).',
    ],
  };
}

/** 13번 상담 순서 — CP↔NP·FC↔AC 블록 상단(요약). 상세 보기(12번 카드)와 겹치지 않게 면담 진행·예시 중심 */
export function buildCounselFlowPairCoordinationContent(
  egogram: readonly EgoOkScaleScore[],
): CounselFlowPairCoordinationContent | null {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Partial<
    Record<EgoScaleId, EgoOkScaleScore>
  >;
  const cp = byId.CP;
  const np = byId.NP;
  const fc = byId.FC;
  const ac = byId.AC;
  if (!cp || !np || !fc || !ac) return null;

  const cpSt = rawScoreToPlus243Tier(cp.raw).stage;
  const npSt = rawScoreToPlus243Tier(np.raw).stage;
  const fcSt = rawScoreToPlus243Tier(fc.raw).stage;
  const acSt = rawScoreToPlus243Tier(ac.raw).stage;

  const topic = `이 내담자: ${formatScaleIdWithExactStage('CP', cpSt)} · ${formatScaleIdWithExactStage('NP', npSt)} / ${formatScaleIdWithExactStage('FC', fcSt)} · ${formatScaleIdWithExactStage('AC', acSt)}`;

  const sessionIntro =
    '부모 에너지(CP·NP)와 아이 에너지(FC·AC)는 각각 한쪽만 올리면 반대쪽이 줄 수 있다고 짧게 설명합니다. 오늘은 CP↔NP 패턴에 대해 해석 설명·예시 대화·수준(단계) 조정을 정하고, 이어서 FC↔AC 패턴도 같은 순서로 각각 진행합니다.';

  const sections = [
    cpNpCounselFlowSection(cp, np, cpSt, npSt),
    fcAcCounselFlowSection(fc, ac, fcSt, acSt),
  ].map((sec) => ({
    ...sec,
    lines: sec.lines.map((line) => applyPlus243StageWording(line)),
  }));

  const closing =
    '마무리: CP↔NP에서 정한 과제 1개와 FC↔AC에서 정한 과제 1개 중, 이번 주에 실제로 하기 쉬운 것 하나만 골라 글로 적게 합니다.';

  return {
    topic,
    sessionIntro: applyPlus243StageWording(sessionIntro),
    sections,
    closing: applyPlus243StageWording(closing),
  };
}

/**
 * A(어른) 조율 안내 — 상담사용 부연(「이는 A(어른) N단계에 맞춘 …」).
 * 권장·부족·과잉 단계에 맞춰 같은 형식으로 생성한다.
 */
export function buildCounselorAdultCoordinationRationale(aSt: Plus243Stage): string {
  if (isDeficitStage(aSt)) {
    return `이는 A(어른) ${aSt}단계(낮은 편)에 맞춘 「사실 확인·짧게 적기」 기능으로, CP·NP·FC·AC를 건드리기 전에 생각을 한두 문장으로만 적고 맞는지 되물어 보게 해서, 복잡한 계획 없이 다른 자아 실천이 정해진 한 가지 행동으로 이어지게 하려는 안내입니다.`;
  }
  if (isExcessStage(aSt)) {
    return `이는 A(어른) ${aSt}단계(높은 편)에 맞춘 「이성에 감정·관계 한 줄 더하기」 기능으로, CP·NP·FC·AC를 건드리기 전에 결론만 내리지 않게 해서, 나머지 자아 조율이 수치·논리만 따라가지 않고 관계 맥락과 함께 이어지게 하려는 안내입니다.`;
  }
  return `이는 A(어른) ${aSt}단계에 맞춘 「판단·계획·성찰」 기능으로, CP·NP·FC·AC를 건드리기 전에 상담의 문제 정의와 목표 한 가지를 적어 두게 해서, 나머지 자아 조율이 감정·습관만 따라가지 않고, 정해진 한 가지 변화로 이어지게 하려는 안내입니다.`;
}

/** 상담 순서 A 자아 블록 — FC 등과 동일하게 짧은 불릿 2~3개 */
export function buildCounselorAdultCoordinationPrompts(egogram: readonly EgoOkScaleScore[]): string[] {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Partial<
    Record<EgoScaleId, EgoOkScaleScore>
  >;
  const a = byId.A;
  if (!a) return [];

  const aSt = rawScoreToPlus243Tier(a.raw).stage;
  const main =
    '다른 에너지를 바꾸기 전에 「지금 무엇이 문제인지」「한 가지만 바꾸면 뭐가 좋아질지」를 글로 적게 합니다.';

  const aLow = aSt <= 3;
  const aHigh = aSt >= 7;
  let follow =
    '문제와 목표를 글로 정리한 뒤 다른 에너지 조절로 이어갑니다.';
  if (aLow) {
    follow = `A가 ${aSt}단계로 낮은 편이면, 말한 내용을 짧게 적어 두었다가 「제가 이해한 게 맞나요?」처럼 되물어 맞는지부터 확인합니다. 생각을 글로 적는 연습부터 같이합니다.`;
  } else if (aHigh) {
    follow = `A가 ${aSt}단계로 높은 편이면, 결론만 내리지 말고 「지금 기분은…」「상대와의 관계는…」처럼 감정·관계 한 줄을 붙이게 합니다.`;
  }

  return [main, follow].map((line) => applyPlus243StageWording(line));
}

export type ClientTasksForCounselorBlock = {
  instruction: string;
  practiceTopics: string[];
};

function shortClientTherapyTitle(line: string): string {
  return shortClientTherapyTitleFromMeasure(line);
}

/** 내담자 자율치료 — 공통 지시 1문장 + 실천 주제 목록 */
export function formatClientTasksForCounselor(
  scaleId: EgoScaleId,
  tasks: string[],
  options?: { inRecommended?: boolean },
): ClientTasksForCounselorBlock {
  const inRecommended = options?.inRecommended === true;
  return {
    instruction: inRecommended
      ? RECOMMENDED_CLIENT_THERAPY_INSTRUCTION
      : `아래 주제 중 하나만 골라 내담자에게 읽어 주세요. 「다음 면담까지 ${scaleId} 관련으로 일상에서 한 번만 해 보면 된다」고 안내하면 됩니다. 크게 바꾸기보다 정한 장면에서 짧게 시도하는 연습입니다.`,
    practiceTopics: tasks,
  };
}

/** @deprecated buildPlus243StageGuidance 사용 */
export function buildAdjacentTransitionMessages(scaleId: EgoScaleId, stage: Plus243Stage): string[] {
  return buildPlus243StageGuidance(scaleId, stage);
}

/** 현재 단계와 맞지 않는 ‘7단계 이상’·과잉 전제 주의문 제거 */
function cautionsForStage(cautions: string[], stage: Plus243Stage): string[] {
  return cautions.filter((line) => {
    if (isPlus243RecommendedStage(stage)) {
      if (/7\s*단계|7~9|8단계|9단계/.test(line)) return false;
      if (/과잉|과보호|과민|무감정|자기비하|비판·통제|거절을 잘 못|상단~과잉|넘어\s*높아/.test(line)) return false;
    }
    if (stage < 7 && /7단계\s*이상/.test(line)) return false;
    if (stage >= 7 && /4~6단계|권장 구간에서 안정/.test(line) && stage > 6) return false;
    return true;
  });
}

const COUNSELOR_TASKS: Record<EgoScaleId, Record<BandKey, string[]>> = {
  CP: {
    deficit: [
      '현재 CP 단계·243+ 9단계 표기(1~9)를 설명하고, 목표를 인접 단계(현재+1)로만 합의합니다.',
      '과제: 두 의자·리더십 훈련 등 1~2가지를 주간 단위로 정하고 다음 상담에서 점검합니다.',
      'FC·AC와의 조합을 보며 충동·억압 패턴이 있는지 관찰합니다.',
    ],
    normal: [
      '현재 CP 단계가 권장(4~6)인지 확인하고, 7단계(과잉)로 올라가는 스트레스 요인을 짚습니다.',
      '원칙·책임 강점을 인정한 뒤, 관계에서의 권위 사용 방식을 구체 사례로 검토합니다.',
    ],
    excess: [
      '과잉 CP(7~9단계)의 비판·통제가 관계에 미치는 영향을 사실 위주로 정리합니다.',
      '한 단계 낮추기 계약(경청·질문 비율 늘리기)을 세우고, 소진 징후를 모니터링합니다.',
      'CP·AC 동반 과잉 시 억압 후 폭발 가능성을 안전하게 탐색합니다.',
    ],
  },
  NP: {
    deficit: [
      'NP 부족(1~3)일 때 관계·가정에서의 ‘차가움’ 인식을 탐색하고, 작은 돌봄 행동 하나를 과제로 둡니다.',
      'CP도 부족(1~3)이면 엄격함 비교 대신, 서로 영향을 주고받을 힘이 약하므로 먼저 한 단계씩 키우도록 안내합니다.',
      'CP가 과잉(7~9)일 때만 엄격함+NP 부족 조합을 설명합니다.',
    ],
    normal: [
      '현재 NP 단계와 권장 구간을 확인하고, 과보호로 넘어가는지 점검합니다.',
      '거절 연습·역할 분담을 상담 안에서 리허설합니다.',
    ],
    excess: [
      '7~9단계 NP는 과보호·과잉개입 구간임을 명확히 설명합니다(권장 4~6 아님).',
      '상대의 자립을 해치지 않도록 개입 강도를 단계적으로 낮추는 계획을 세웁니다.',
    ],
  },
  A: {
    deficit: [
      'A 부족 시 즉흥·일관성 문제를 사례와 함께 정리하고, 메모·1~10 세기 등 A 활성화 과제를 줍니다.',
    ],
    normal: [
      '현재 A 단계가 권장인지 확인하고, 감정·관계 배려 균형을 점검합니다.',
    ],
    excess: [
      '7~9단계 A는 과잉(기계적·무감정) 구간임을 설명합니다.',
      'FC·여가 활동을 일정에 넣도록 돕고, 감정 라벨링을 연습하게 합니다.',
    ],
  },
  FC: {
    deficit: [
      'FC 낮음(1~3)과 폐쇄·억압 패턴을 탐색하고, 유머·작은 즐거움 과제를 1개씩 부여합니다.',
      'AC·CP가 높을 때의 스트레스 배출 경로를 함께 봅니다.',
    ],
    normal: [
      '현재 FC 단계 유지·미세 조절(6↔7)만 논의합니다.',
    ],
    excess: [
      '7~9단계 FC는 충동·자기중심 과잉 구간임을 설명합니다.',
      '약속·규칙 준수 계약과 AC 쪽 배려 행동을 짝지어 과제로 둡니다.',
    ],
  },
  AC: {
    deficit: [
      'AC 낮음(1~3)과 독단·자기중심 인상을 사례로 검토하고, 경청·타협 과제를 둡니다.',
    ],
    normal: [
      '현재 AC 단계와 협력 강점을 인정하고, 억압 누적 신호를 체크합니다.',
    ],
    excess: [
      '7~9단계 AC는 자기비하·과순응 과잉 구간임을 설명합니다.',
      'A(어른) 자아로 선 긋기·거절 문장을 작성하는 연습을 상담에서 합니다.',
    ],
  },
};

export function getManualNineStageBlock(scaleId: EgoScaleId, stage: Plus243Stage): ManualNineStageBlock {
  const key = bandKey(stage);
  const base = SCALE_BLOCKS[scaleId][key];
  return {
    ...base,
    raiseMeasures: RAISE_MEASURES[scaleId],
    lowerMeasures: LOWER_MEASURES[scaleId],
  };
}

export type ManualNineStageInsight = {
  tier: Plus243Tier;
  stage: Plus243Stage;
  trait: string;
  strengths: string[];
  cautions: string[];
  measures: string[];
};

export function resolveManualInsightRole(
  stage: Plus243Stage,
  context: 'extreme' | 'neutral',
): ManualInsightRole {
  if (isPlus243RecommendedStage(stage)) {
    return 'inRange';
  }
  if (context === 'extreme') {
    return stage >= 7 ? 'peak' : 'low';
  }
  return 'offRange';
}

/** peak/low=극단 척도 · inRange=4~6 · offRange=권장 밖(중간 척도) */
export function buildManualNineStageInsight(
  scaleId: EgoScaleId,
  raw: number,
  role: ManualInsightRole,
  stages?: EgogramStageMap,
  negativeBand?: EgogramNegativeBand,
): ManualNineStageInsight {
  const tier = rawScoreToPlus243Tier(raw);
  const block = getManualNineStageBlock(scaleId, tier.stage);
  const stageLead = formatScaleIdWithExactStage(scaleId, tier.stage);
  const adaptedTrait =
    adaptCrossScaleCautionLines([block.trait], stages, scaleId, negativeBand)[0] ?? block.trait;

  let trait: string;
  if (isPlus243RecommendedStage(tier.stage)) {
    trait = `${stageLead} ${RECOMMENDED_STAGE_TRAIT[scaleId]}`;
  } else if (role === 'offRange') {
    trait = `${stageLead} ${PLUS243_RECOMMENDED_RANGE_LABEL} 밖입니다. ${adaptedTrait}`;
  } else {
    trait = `${stageLead} ${adaptedTrait}`;
  }

  const measures =
    tier.stage >= 7
      ? block.lowerMeasures
      : tier.stage <= 3
        ? block.raiseMeasures
        : isPlus243RecommendedStage(tier.stage)
          ? [...block.raiseMeasures.slice(0, 2), ...block.lowerMeasures.slice(0, 2)]
          : block.raiseMeasures;

  return {
    tier,
    stage: tier.stage,
    trait,
    strengths: [...block.strengths],
    cautions: adaptCrossScaleCautionLines(
      cautionsForStage([...block.cautions], tier.stage),
      stages,
      scaleId,
      negativeBand,
    ),
    measures,
  };
}

export type SelfHelpTherapyScalePlan = {
  scaleId: EgoScaleId;
  displayName: string;
  raw: number;
  stage: Plus243Stage;
  tierLabel: string;
  stageLeadIn: string;
  summary: string;
  inRecommended: boolean;
  /** 단계 유지·이동·회복 안내 (243+와 동일) */
  guidanceLines: string[];
  counselorTasks: string[];
  clientTasks: string[];
  clientTherapyExamples: ClientTherapyExampleItem[];
};

export function buildSelfHelpTherapyScalePlan(
  scale: EgoOkScaleScore,
  egogram?: readonly EgoOkScaleScore[],
): SelfHelpTherapyScalePlan {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const band = bandKey(tier.stage);
  const inRecommended = isPlus243RecommendedStage(tier.stage);
  const role = resolveManualInsightRole(tier.stage, 'neutral');
  const stages = egogram ? stagesFromEgogram(egogram) : undefined;
  const polarityBand = egogramNegativeBandForScale(scale);
  const focused = buildManualNineStageInsight(scale.id, scale.raw, role, stages, polarityBand);
  let counselorTasks = [...COUNSELOR_TASKS[scale.id][band]];
  if (scale.id === 'NP' && band === 'deficit' && stages) {
    const cp = stages.CP;
    if (cp != null && isDeficitStage(cp)) {
      counselorTasks = counselorTasks.filter((line) => !line.includes('CP가 과잉(7~9)일 때만'));
    } else if (cp != null && !isExcessStage(cp)) {
      counselorTasks = counselorTasks.filter((line) => !line.includes('CP가 과잉(7~9)일 때만'));
    } else {
      counselorTasks = counselorTasks.filter((line) => !line.includes('CP도 부족(1~3)이면'));
    }
  }
  const wordingCtx = { scaleId: scale.id, stage: tier.stage };
  const measures = focused.measures.map((line) => applyPlus243StageWording(line, wordingCtx));

  let resolvedCounselorTasks = counselorTasks;
  let clientTherapyExamples: ClientTherapyExampleItem[];

  if (inRecommended) {
    resolvedCounselorTasks = RECOMMENDED_COUNSELOR_TASKS[scale.id];
    clientTherapyExamples = RECOMMENDED_CLIENT_THERAPY_EXAMPLES[scale.id].map((item) => ({
      title: item.title,
      playbook: {
        purpose: applyPlus243StageWording(item.playbook.purpose, wordingCtx),
        topicSummary: applyPlus243StageWording(item.playbook.topicSummary, wordingCtx),
        topicDetail: applyPlus243StageWording(item.playbook.topicDetail, wordingCtx),
        whySelfHelp: applyPlus243StageWording(item.playbook.whySelfHelp, wordingCtx),
        egoTherapyImpact: applyPlus243StageWording(item.playbook.egoTherapyImpact, wordingCtx),
        expectedEffects: item.playbook.expectedEffects.map((line) =>
          applyPlus243StageWording(line, wordingCtx),
        ),
        steps: item.playbook.steps.map((step) => applyPlus243StageWording(step, wordingCtx)),
        scenarios: item.playbook.scenarios.map((sc) => ({
          ...sc,
          heading: applyPlus243StageWording(sc.heading, wordingCtx),
          setup: sc.setup ? applyPlus243StageWording(sc.setup, wordingCtx) : undefined,
          beats: sc.beats.map((beat) => ({
            ...beat,
            speaker: beat.speaker ? applyPlus243StageWording(beat.speaker, wordingCtx) : undefined,
            direction: beat.direction
              ? applyPlus243StageWording(beat.direction, wordingCtx)
              : undefined,
            line: beat.line ? applyPlus243StageWording(beat.line, wordingCtx) : undefined,
            text: beat.text ? applyPlus243StageWording(beat.text, wordingCtx) : undefined,
          })),
        })),
      },
    }));
  } else {
    clientTherapyExamples = measures.map((line) => {
      const title = shortClientTherapyTitle(line);
      const playbook = buildFallbackClientTherapyPlaybook(scale.id, title, line);
      return {
        title,
        playbook: {
          purpose: applyPlus243StageWording(playbook.purpose, wordingCtx),
          topicSummary: applyPlus243StageWording(playbook.topicSummary, wordingCtx),
          topicDetail: applyPlus243StageWording(playbook.topicDetail, wordingCtx),
          whySelfHelp: applyPlus243StageWording(playbook.whySelfHelp, wordingCtx),
          egoTherapyImpact: applyPlus243StageWording(playbook.egoTherapyImpact, wordingCtx),
          expectedEffects: playbook.expectedEffects.map((line) =>
            applyPlus243StageWording(line, wordingCtx),
          ),
          steps: playbook.steps.map((step) => applyPlus243StageWording(step, wordingCtx)),
          scenarios: playbook.scenarios.map((sc) => ({
            ...sc,
            heading: applyPlus243StageWording(sc.heading, wordingCtx),
            setup: sc.setup ? applyPlus243StageWording(sc.setup, wordingCtx) : undefined,
            beats: sc.beats.map((beat) => ({
              ...beat,
              speaker: beat.speaker ? applyPlus243StageWording(beat.speaker, wordingCtx) : undefined,
              direction: beat.direction
                ? applyPlus243StageWording(beat.direction, wordingCtx)
                : undefined,
              line: beat.line ? applyPlus243StageWording(beat.line, wordingCtx) : undefined,
              text: beat.text ? applyPlus243StageWording(beat.text, wordingCtx) : undefined,
            })),
          })),
        },
      };
    });
  }

  return {
    scaleId: scale.id,
    displayName: scale.label,
    raw: scale.raw,
    stage: tier.stage,
    tierLabel: tier.label,
    stageLeadIn: formatCurrentStageLeadIn(tier),
    summary: applyPlus243StageWording(focused.trait, wordingCtx),
    inRecommended,
    guidanceLines: buildPlus243StageGuidance(scale.id, tier.stage, stages, polarityBand).map((line) =>
      applyPlus243StageWording(line, wordingCtx),
    ),
    counselorTasks: resolvedCounselorTasks.map((line) =>
      personalizeCounselorTaskLine(line, scale.id, tier, stages),
    ),
    clientTasks: inRecommended
      ? clientTherapyExamples.map((ex) => ex.title)
      : measures,
    clientTherapyExamples,
  };
}

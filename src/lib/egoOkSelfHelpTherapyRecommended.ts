import type { EgoScaleId } from '@/lib/egoOkScoring';
import { PLUS243_RECOMMENDED_RANGE_LABEL } from '@/lib/egoOkPlus243StageWording';
import {
  CLIENT_THERAPY_TOPIC_COPY,
  defaultTopicDetail,
  defaultTopicSummary,
} from '@/lib/egoOkClientTherapyTopicCopy';
import {
  CLIENT_THERAPY_PRACTICAL_SCENARIOS,
  buildFallbackClientTherapyPracticalScenarios,
  type ClientTherapyPracticalScenario,
} from '@/lib/egoOkClientTherapyPracticalScenarios';

export type {
  ClientTherapyPracticalScenario,
  ClientTherapyScenarioBeat,
  ClientTherapyScenarioMode,
} from '@/lib/egoOkClientTherapyPracticalScenarios';

export type ClientTherapyPlaybook = {
  /** 내담자가 하는 일을 짧게 소개 */
  purpose: string;
  /** 주제 한눈에 요약 */
  topicSummary: string;
  /** 쉬운 상세 설명 */
  topicDetail: string;
  /** 이 주제가 자율치료(혼자·일상에서 시도)에 적합한 이유 */
  whySelfHelp: string;
  /** 이 블록 자아 치료 방향에 어떻게 영향을 주는지 */
  egoTherapyImpact: string;
  /** 기대되는 변화·효과 */
  expectedEffects: string[];
  /** 상담 용어 팝업·관찰 기록용 진행 단계 */
  steps: string[];
  /** 실전예제 — 혼자·대화·행동 시나리오(대본) */
  scenarios: ClientTherapyPracticalScenario[];
};

const EGO_SCALE_THERAPY_LABEL: Record<EgoScaleId, string> = {
  CP: 'CP(비판적 부모)',
  NP: 'NP(양육적 부모)',
  A: 'A(어른)',
  FC: 'FC(자유로운 아이)',
  AC: 'AC(순응하는 아이)',
};

const CLIENT_THERAPY_RATIONALE: Record<
  string,
  Pick<ClientTherapyPlaybook, 'whySelfHelp' | 'egoTherapyImpact' | 'expectedEffects'>
> = {
  '원칙 한 줄 적기': {
    whySelfHelp:
      '종이에 한 줄만 적으면 되어 장소·시간 제약이 적고, CP가 권장구간일 때 “지금 잘 쓰는 기준”을 크게 흔들지 않고 점검하기 좋습니다.',
    egoTherapyImpact:
      'CP 치료는 잔소리·비난을 늘리는 것이 아니라, 책임과 기준을 관계 안에서 쓰는 연습입니다. 원칙 한 줄은 CP 에너지를 올리기보다 “내가 지키려는 기준”을 분명히 해, 스트레스 때 과하게 비판하거나 규칙을 포기하는 쪽으로 치우치지 않게 돕습니다. 기대 효과는 아래처럼 일상 반응과 상담 대화에로 이어집니다.',
    expectedEffects: [
      '스트레스 순간에도 “내가 중요하게 보는 것”을 떠올리기 쉬워집니다.',
      '상담 때 구체적인 최근 사례를 말로 꺼내기 쉬워집니다.',
      '잘했다·실패했다보다 “한 번 점검했다”는 자율 실천 기록이 남습니다.',
    ],
  },
  '거절·선 긋기 한 문장 리허설': {
    whySelfHelp:
      '말을 미리 적고 혼잣말로 읽는 것만으로도 연습이 되며, 실제 거절 전에 부담을 낮출 수 있어 혼자서도 시작하기 쉽습니다.',
    egoTherapyImpact:
      'CP 자율치료에서 자주 다루는 “거절·선 긋기”를 부담 없이 연습하는 주제입니다. 관계를 끊는 CP가 아니라, 책임 범위를 지키는 CP로 작동하게 하며, 상담에서 정한 CP 조절 방향(말투·부담 분담)이 실제 부탁 장면에 스며들 수 있게 합니다.',
    expectedEffects: [
      '부탁이 왔을 때 바로 “네”하지 않고 한 박자 쉬는 습관이 붙기 시작합니다.',
      '관계를 끊는 것이 아니라 부담을 줄인다는 점이 몸으로 느껴질 수 있습니다.',
      '다음 면담에 “연습만 했다 / 한 번 썼다”를 구분해 이야기할 수 있습니다.',
    ],
  },
  '경청 후 질문 하나': {
    whySelfHelp:
      '대화 한 번, 질문 한 문장이면 끝나 일상 속에서 바로 시도할 수 있고, CP를 키우기보다 “확인” 습관을 붙이는 데 맞습니다.',
    egoTherapyImpact:
      'CP가 권장구간일 때 치료 초점은 “지시·판결” 대신 “듣고 맞추기”에 가깝습니다. 확인 질문 하나는 CP를 약하게 만드는 것이 아니라, 성급한 결론·비내로 이어지는 CP 패턴을 한 박자 늦추는 연습입니다. 관계에서의 권위를 유지하면서 상대를 누르지 않게 합니다.',
    expectedEffects: [
      '오해로 번지기 전에 사실을 맞출 기회가 늘어납니다.',
      '상대 입장에서 내가 덜 답답하게 느껴질 수 있습니다.',
      '질문 하나만의 작은 성공 경험이 쌓입니다.',
    ],
  },
  '칭찬·격려 한 마디': {
    whySelfHelp:
      '문자·쪽지 한 통이면 충분해 부담이 적고, NP가 권장구간일 때 이미 있는 돌봄을 “한 번 더 의식”하는 수준으로 맞습니다.',
    egoTherapyImpact:
      'NP 치료는 돌봄·격려를 키우되, 대신 해 주기·과보호로 넘어가지 않게 조절하는 것입니다. 칭찬 한 마디는 NP 강점을 살리면서도 “모든 걸 떠안는 NP”가 아니라 “말로 따뜻함을 전하는 NP”로 쓰게 합니다. NP 자율치료 과제가 관계에서 실제로 어떤 느낌을 주는지 점검하기 좋습니다.',
    expectedEffects: [
      '타인에게도, 나에게도 “잘하고 있다”는 신호가 전해질 수 있습니다.',
      '과한 개입 없이 관계를 따뜻하게 유지하는 연습이 됩니다.',
      '상담에서 실제로 한 말·반응을 짧게 공유하기 쉽습니다.',
    ],
  },
  '한 걸음 물러서기': {
    whySelfHelp:
      '대신 해 주는 행동을 줄이는 관찰은 일상 한 번의 선택으로 끝날 수 있어, 혼자 기록하며 자율적으로 할 수 있습니다.',
    egoTherapyImpact:
      'NP가 높을 때 치료는 “더 도와주기”가 아니라 “한 걸음 물러서 독립을 남기기”인 경우가 많습니다. 이 주제는 NP 에너지를 줄이라는 뜻이 아니라, 소진·과보호 신호를 줄이며 건강한 돌봄 NP를 유지하는 연습입니다. 상담에서 본 NP 조절 계획이 일상 개입 강도와 연결됩니다.',
    expectedEffects: [
      '과보호로 인한 소진을 줄이는 방향을 몸으로 느낄 수 있습니다.',
      '상대가 스스로 해보는 여지가 생깁니다.',
      '「상대가 어떻게 반응했는지 / 내 피로(0~10)」를 숫자·한 줄로 남길 수 있습니다.',
    ],
  },
  '거절 연습(도움 맡기기)': {
    whySelfHelp:
      '거절 문장을 적고 한 번 말해 보는 것만으로도 NP 소진을 막는 첫걸음이 되며, 짧게 끝나 자율치료에 잘 맞습니다.',
    egoTherapyImpact:
      'NP 자율치료에서 “거절 못 함”은 과잉 돌봄으로 이어져 CP·신체 피로와도 연결됩니다. 짧은 거절은 NP를 차갑게 만드는 게 아니라, 도움을 지속 가능하게 쓰도록 경계를 세우는 연습입니다. 치료 목표인 NP 유지·조절이 “맡지 않기” 한 번으로 구체화됩니다.',
    expectedEffects: [
      '도와주고 싶은 마음과 한계를 동시에 인정하는 연습이 됩니다.',
      '죄책감이 올라와도 다음 면담에서 다룰 재료가 생깁니다.',
      '관계가 무너졌다기보다 “한 번 선을 그었다”는 경험이 쌓일 수 있습니다.',
    ],
  },
  '문제·목표 한 줄씩 적기': {
    whySelfHelp:
      '복잡한 상황을 두 줄로만 적으면 되어 A(어른) 정리 기능을 크게 건드리지 않고, 혼자서 머리를 가다듬기에 좋습니다.',
    egoTherapyImpact:
      'A 치료의 출발점은 다른 자아를 건드리기 전 “지금 문제·한 가지 목표”를 글로 정리하는 것입니다. 이 주제는 A가 권장구간일 때 어른 기능을 유지·강화하며, 상담에서 CP·NP·FC·AC 조율 논의가 한 줄 요약 위에서 이뤄지게 합니다. 막연한 불안보다 실행 가능한 한 가지에 에너지가 모입니다.',
    expectedEffects: [
      '상담 시간에 “지금 뭐가 문제인지” 바로 말하기 쉬워집니다.',
      '이번 주에 손댈 한 가지가 분명해집니다.',
      '○/△/× 체크만으로도 자율 실천 여부를 점검할 수 있습니다.',
    ],
  },
  '사실 확인 질문 하나': {
    whySelfHelp:
      '질문 한 문장이면 대화가 끝나므로 일상에서 바로 시도할 수 있고, 판단 전에 사실을 모으는 A 기능 유지에 맞습니다.',
    egoTherapyImpact:
      'A 자율치료는 성급한 결론·조언(과한 A)이나 계획 없이 흘려보내기(약한 A) 사이 균형을 봅니다. 확인 질문은 “판단하는 어른”이 되기 전 “듣고 모으는 어른”을 한 번 쓰게 해, 갈등·오해를 A 단계에서 정리하기 쉽게 합니다.',
    expectedEffects: [
      '오해·갈등이 커지기 전에 멈출 수 있는 지점이 생깁니다.',
      '상대가 “들어줬다”고 느끼기 쉬워집니다.',
      '확인 질문을 쓴 경험이 다음 대화에서도 떠오릅니다.',
    ],
  },
  '감정·관계 한 줄 붙이기': {
    whySelfHelp:
      '조언 끝에 감정 한 줄만 덧붙이면 되어 부담이 적고, A가 권장구간일 때 이성만으로 끝내는 습관을 부드럽게 보완합니다.',
    egoTherapyImpact:
      'A가 잘 작동해도 관계에서는 차갑게 들릴 수 있습니다. 감정 한 줄은 A 치료에서 NP·FC 쪽 신호를 한 문장으로 보완하는 연습이며, “정리해 줬다”는 A가 “함께 느꼈다”는 관계 신호와 맞물리게 합니다. 이성과 감정을 동시에 쓰는 어른 A로 이어집니다.',
    expectedEffects: [
      '상대가 나의 말을 덜 냉정하게 받아들일 수 있습니다.',
      '나도 관계를 유지하면서 정리했다는 느낌을 가질 수 있습니다.',
      '실제로 덧붙인 문장과 반응을 상담에 가져가기 쉽습니다.',
    ],
  },
  '5분 즐거움·유머': {
    whySelfHelp:
      '5분이면 일정에 끼워 넣기 쉽고 FC를 과하게 키우지 않으면서 “즐거움을 일부러 쓴” 경험을 혼자 만들 수 있습니다.',
    egoTherapyImpact:
      'FC 치료는 유머·즐거움을 늘리되 충동·무책임으로 치우치지 않게 “작고 의도된” 표현부터 봅니다. 5분 과제는 FC 단계를 확 끌어올리기보다, 무기력·표현 회피(낮은 FC) 쪽 신호를 완화하는 유지·보강 연습입니다. CP·AC가 바빠도 재미·표현이 완전히 끊기지 않게 합니다.',
    expectedEffects: [
      '무기력한 날에도 작은 활력 단서가 생길 수 있습니다.',
      '웃음·가벼움을 “허락”하는 감각이 붙을 수 있습니다.',
      '기분 한 줄 기록이 다음 상담 자료가 됩니다.',
    ],
  },
  '하고 싶은 말 한 줄': {
    whySelfHelp:
      '한 문장만 꺼내면 되어 억눌린 표현을 부담 없이 시도하기 좋고, FC를 권장구간에서 유지하는 연습에 맞습니다.',
    egoTherapyImpact:
      'FC 자율치료는 농담·솔직함을 살리되 관계를 해치지 않는 범위에서 표현을 되찾는 것입니다. 한 줄 말하기는 억압된 FC가 CP·AC에 눌려 참는 패턴을 풀어 주며, 상담에서 다루는 FC 과제(표현·유머)가 실제 대상·맥락과 연결됩니다.',
    expectedEffects: [
      '말을 삼킨 뒤 쌓이는 답답함이 조금 풀릴 수 있습니다.',
      '마음 편한 상대와의 관계에서 말·표현이 다시 나오기 쉬워집니다.',
      '후련함·부끄러움을 구분해 스스로 알아차릴 수 있습니다.',
    ],
  },
  '웃음·표현 기록': {
    whySelfHelp:
      '하루 한 줄 메모면 충분해 부담 없이, 웃거나 표현한 순간을 스스로 관찰하는 자율 점검에 적합합니다.',
    egoTherapyImpact:
      'FC 치료에서 “얼마나 올릴까”보다 “언제 웃거나 표현했는지”를 아는 것이 먼저일 때가 많습니다. 기록은 FC 자율치료의 진행을 숫자가 아닌 사례로 보여 주며, 상담사와 FC 유지·보강 방향을 다음 주로 이어가기 쉽게 합니다.',
    expectedEffects: [
      '웃음·표현이 없는 날도 패턴으로 알아차릴 수 있습니다.',
      '무엇이 웃음·표현에 도움이 됐는지 단서가 모입니다.',
      '상담 때 추상적이지 않은 구체 한 가지를 말할 수 있습니다.',
    ],
  },
  '경청·맞장구 한 번': {
    whySelfHelp:
      '대화 한 번에 맞장구 한 번만 하면 되어, AC 협력을 일상에서 짧게 쓰기 좋은 과제입니다.',
    egoTherapyImpact:
      'AC 치료는 맞춤·경청을 살리되 과순응·자기억압으로 넘어가지 않게 보는 것입니다. 맞장구 한 번은 “끝까지 듣는 AC”를 연습해, 무시·독단(낮은 AC)이나 침묵·참기만(과한 AC) 사이에서 협력 AC를 씁니다. 관계 유지와 자기 목소리 사이 균형 점검과도 맞습니다.',
    expectedEffects: [
      '상대가 “들려줬다”고 느낄 수 있습니다.',
      '나도 끊지 않고 듣는 연습이 한 번은 됩니다.',
      '표정·말투 변화를 관찰해 기록할 수 있습니다.',
    ],
  },
  '타협안 한 가지 제안': {
    whySelfHelp:
      '타협 문장을 미리 적고 한 번 말하는 수준이면 혼자 준비·시도할 수 있어, AC 균형 점검에 맞습니다.',
    egoTherapyImpact:
      'AC 자율치료는 싸우지 않고도 내 의견을 남기는 방법을 찾는 것입니다. 타협안 한 문장은 순응만 하거나 반발만 하는 패턴을 “제안하는 AC”로 바꿉니다. 상담에서 정한 AC 조절(과순응·독단)과 직접 맞닿는 행동 과제입니다.',
    expectedEffects: [
      '순응만 하거나 맞서기만 하는 패턴 사이에 선택지가 생깁니다.',
      '갈등이 “한 문장 제안”으로 시작될 수 있습니다.',
      '분위기 변화를 짧게 남길 수 있습니다.',
    ],
  },
  '맞춘 뒤 감정 체크': {
    whySelfHelp:
      '숫자와 한 줄 메모는 혼자서도 충분히 할 수 있어, AC 과순응·억압을 스스로 점검하는 자율치료에 잘 맞습니다.',
    egoTherapyImpact:
      'AC가 7단계 쪽일 때 치료는 맞춤 자체를 없애기보다 “맞춘 뒤 나는 괜찮은가”를 보는 것입니다. 감정 체크는 억압된 불만이 쌓이기 전에 A·FC 쪽 신호로 번역하게 하며, AC 자율치료가 관계 희생이 아닌 선택적 협력이 되도록 돕습니다.',
    expectedEffects: [
      '참은 뒤 불편함을 빨리 알아차릴 수 있습니다.',
      '다음에 쓸 말을 미리 준비하는 습관이 붙습니다.',
      '억압이 쌓이기 전에 한 번 표현해 볼 기회가 생깁니다.',
    ],
  },
};

/** vitest 등에서 최소 playbook 픽스처 */
export function testClientTherapyPlaybook(purpose: string, steps: string[]): ClientTherapyPlaybook {
  const whySelfHelp = '짧은 일상 연습으로 혼자 시도하기 좋은 과제입니다.';
  const egoTherapyImpact = '해당 자아 치료 방향을 일상에서 한 번 점검하는 연습입니다.';
  return {
    purpose,
    topicSummary: defaultTopicSummary('테스트 주제'),
    topicDetail: defaultTopicDetail(whySelfHelp, egoTherapyImpact),
    steps,
    scenarios: [],
    whySelfHelp,
    egoTherapyImpact,
    expectedEffects: ['한 번 시도한 경험이 남습니다.', '다음 상담에서 공유하기 쉽습니다.'],
  };
}

const EGO_SCALE_THERAPY_AIM: Record<EgoScaleId, string> = {
  CP: '비난·명령을 늘리기보다 원칙·거절·책임을 관계 안에서 쓰는 것',
  NP: '돌봄·격려는 살리되 과보호·소진으로 넘어가지 않게 하는 것',
  A: '사실·판단으로 정리하되 감정·관계를 놓치지 않는 것',
  FC: '즐거움·표현을 살리되 충동·회피로 치우치지 않게 하는 것',
  AC: '경청·협력은 유지하되 과순응·억압·독단을 줄이는 것',
};

export function normalizeClientTherapyFocusLine(sourceLine: string): string {
  return sourceLine.replace(/^•\s*/, '').trim();
}

/** 측정 안내 문장을 괄호 없이 본문 문장으로 씁니다 */
export function clientTherapyFocusAsSentence(sourceLine: string): string {
  const focus = normalizeClientTherapyFocusLine(sourceLine);
  if (!focus) return '';
  if (/[.。!?]$/.test(focus)) return focus;
  return `${focus}.`;
}

/** 『…』 등이 있는 「~을 줄입니다」 과제 → 짧은 주제 제목 */
export function shortClientTherapyTitleFromMeasure(line: string): string {
  const t = normalizeClientTherapyFocusLine(line);
  const reduceEtc = t.match(/등\s+(.+?)(?:을|를)?\s*줄입니다\.?$/);
  if (reduceEtc && /『/.test(t)) {
    return `${reduceEtc[1].trim()} 줄이기`;
  }
  const first = (t.split(/[.。!]/)[0] ?? t).trim();
  if (first.length <= 40) return first;
  return `${first.slice(0, 38)}…`;
}

function extractQuotedTherapyPhrases(sourceLine: string): string[] {
  return Array.from(sourceLine.matchAll(/『([^』]+)』/g))
    .map((m) => m[1].trim())
    .filter(Boolean);
}

function isAcDomineeringLanguageMeasure(sourceLine: string): boolean {
  return /멋대로 해/.test(sourceLine) && /손해 본다/.test(sourceLine) && /줄입니다|줄인다|줄이/.test(sourceLine);
}

function isAcDismissiveStubbornMeasure(sourceLine: string): boolean {
  return /방약무인/.test(sourceLine) && /잘못을 시인/.test(sourceLine);
}

function buildAcDismissiveAttitudePracticePurpose(title: string): string {
  return [
    `이번 주 「${title}」는 일상에서 딱 한 번만 해 보면 됩니다.`,
    '',
    '· 줄이려는 태도 예: 「알았어 됐어」처럼 무관심해 보이기, 내 말만 맞다고 우기기, 상대 기분 넘기기',
    '· 이번 주 한 번 해 볼 말 예:',
    '  → 「많이 속상했겠다」 (상대 감정 인정)',
    '  → 「그때 내 말이 거칠었어」 (짧은 잘못 인정, 해당될 때만)',
    '',
    '사과를 더 하라는 뜻이 아니에요. 「나 같은 것은…」식 자기비하 없이 한 문장씩이면 됩니다.',
  ].join('\n');
}

/** AC 『멋대로 해』·『손해 본다』 과제 — 대체 말 예시 포함 */
function buildAcDomineeringLanguagePracticePurpose(title: string): string {
  return [
    `이번 주 「${title}」는 일상에서 딱 한 번만 해 보면 됩니다.`,
    '',
    '「멋대로 해」는 내 뜻만 밀 때, 「손해 본다」는 상대를 압박할 때 나오기 쉬운 말이에요.',
    '이번 주 그런 순간이 오면, 잠깐 멈추고 아래 문장 중 하나로 바꿔 말해 보세요.',
    '',
    '· 「멋대로 해」 대신',
    '  → 「네 생각은 어때? 나는 이렇게 하고 싶어.」',
    '  → 「지금은 A가 편한데, 네 쪽은 B야?」',
    '',
    '· 「손해 본다」 대신',
    '  → 「나는 걱정돼. 뭐가 무서한지 말해 줄래?」',
    '  → 「장단점을 같이 정리해 보자.」',
  ].join('\n');
}

/** 측정 과제 fallback — 실천 요약(중복·따옴표 예시 설명 포함) */
export function buildFallbackPracticePurpose(title: string, sourceLine: string): string {
  if (isAcDomineeringLanguageMeasure(sourceLine)) {
    return buildAcDomineeringLanguagePracticePurpose(title);
  }
  if (isAcDismissiveStubbornMeasure(sourceLine)) {
    return buildAcDismissiveAttitudePracticePurpose(title);
  }
  const quoted = extractQuotedTherapyPhrases(sourceLine);
  if (quoted.length > 0 && /줄입니다|줄인다|줄이/.test(sourceLine)) {
    const sample = quoted.slice(0, 2).map((q) => `「${q}」`).join(', ');
    const tail = quoted.length > 2 ? ' 같은 말' : '';
    return (
      `이번 주 「${title}」은 일상 한 장면에서 한 번만 해 보면 됩니다. ` +
      `${sample}${tail}은(는) 상대에게 쓰지 말아야 할 예시이지, 연습해서 늘릴 말이 아닙니다. ` +
      `억압·독단으로 느껴지기 쉬운 순간(버림·협박·단정)을 하나 골라, 그때 대신 할 한 문장만 정해 봅니다.`
    );
  }
  const focusSentence = clientTherapyFocusAsSentence(sourceLine);
  return `이번 주 「${title}」은 일상 한 장면에 옮겨 보는 짧은 연습이에요. ${focusSentence} 정한 날에 한 번만 시도하면 됩니다.`;
}

function buildFallbackTopicPresentation(
  scaleId: EgoScaleId,
  title: string,
  focusLine: string,
): Pick<
  ClientTherapyPlaybook,
  'topicSummary' | 'topicDetail' | 'whySelfHelp' | 'egoTherapyImpact' | 'expectedEffects'
> {
  const focusSentence = clientTherapyFocusAsSentence(focusLine);
  const label = EGO_SCALE_THERAPY_LABEL[scaleId];
  const aim = EGO_SCALE_THERAPY_AIM[scaleId];
  const whySelfHelp = `검사에서 안내한 실천 방향과 이어지는 주제입니다. ${focusSentence} 「${title}」은 그 안내를 상담 없이도 일상 한 장면에서 한 번만 옮겨 보기 좋고, 크게 바꾸기보다 작은 행동으로 시작하면 됩니다.`;
  const egoTherapyImpact = `이 과제는 ${label} 자율치료와 맞물립니다. ${focusSentence} 목표는 ${aim}입니다. 한 번 시도해 보면 상담에서 정한 ${scaleId} 치료가 실제 관계·일상에서 어떻게 느껴지는지 감을 잡기 쉬워집니다.`;

  const topicCopy = CLIENT_THERAPY_TOPIC_COPY[title];
  if (topicCopy) {
    return {
      topicSummary: topicCopy.topicSummary,
      topicDetail: topicCopy.topicDetail,
      whySelfHelp,
      egoTherapyImpact,
      expectedEffects:
        topicCopy.expectedEffects ??
        [
          `「${title}」을 시도하면 ${label} 쪽 변화가 일상 장면과 연결되는 감이 생길 수 있어요.`,
          `이 주제와 관련해 상대 반응·내 기분을 짧게라도 알아차릴 수 있어요.`,
          `“한 번 해 봤다”는 경험이 ${scaleId} 자율치료를 이어가게 합니다.`,
        ],
    };
  }

  return {
    topicSummary: `「${title}」은 검사에서 안내한 ${label} 방향을, 이번 주 딱 한 번 일상에 옮겨 보는 주제예요.`,
    topicDetail: [
      focusSentence,
      `목표는 ${aim}입니다.`,
      '부담을 크게 하지 않고 작은 행동 한 번으로 시작하면 됩니다. 혼자 메모하며 할 수 있고, 다음 면담 때 무엇을 했는지 말로 꺼내기 좋습니다.',
    ].join(' '),
    whySelfHelp,
    egoTherapyImpact,
    expectedEffects: [
      `이 주제와 관련해 상대 반응·내 기분을 짧게라도 알아차릴 수 있어요.`,
      `측정에서 안내한 말·태도가 실제 장면에서 어떻게 느껴지는지 구체적으로 떠올리기 쉬워질 수 있어요.`,
      `다음 면담에 「무엇을 했는지 / 반응 / 내 느낌」을 짧게 말할 재료가 생길 수 있어요.`,
    ],
  };
}

/** @internal rationale map keys must match example titles */
function buildClientTherapyPlaybook(
  title: string,
  purpose: string,
  steps: string[],
): ClientTherapyPlaybook {
  const extra = CLIENT_THERAPY_RATIONALE[title];
  const topic = CLIENT_THERAPY_TOPIC_COPY[title];
  if (
    !extra?.whySelfHelp ||
    !extra.egoTherapyImpact ||
    extra.expectedEffects.length === 0 ||
    !topic?.topicSummary ||
    !topic.topicDetail
  ) {
    throw new Error(`Missing client therapy rationale for 「${title}」`);
  }
  const scenarios = CLIENT_THERAPY_PRACTICAL_SCENARIOS[title];
  if (!scenarios?.length) {
    throw new Error(`Missing client therapy practical scenarios for 「${title}」`);
  }
  return {
    purpose,
    topicSummary: topic.topicSummary,
    topicDetail: topic.topicDetail,
    steps,
    scenarios,
    whySelfHelp: extra.whySelfHelp,
    egoTherapyImpact: extra.egoTherapyImpact,
    expectedEffects: topic.expectedEffects ?? extra.expectedEffects,
  };
}

export type ClientTherapyExampleItem = {
  title: string;
  playbook: ClientTherapyPlaybook;
};

const rec = PLUS243_RECOMMENDED_RANGE_LABEL;

export const RECOMMENDED_COUNSELOR_TASKS: Record<EgoScaleId, string[]> = {
  CP: [
    `현재 CP가 ${rec}임을 설명하고, 원칙·책임이 잘 드러난 최근 사례 1개를 함께 짚습니다.`,
    '7단계 쪽 신호(비난·명령 증가)와 3단계 쪽 신호(규칙 회피)를 구분해, 지금은 유지가 목표임을 안내합니다.',
    '이번 주 과제는 CP 단계를 바꾸지 않고, 스트레스 순간에 한 번 쓴 말 한 문장만 기록해 오는 것으로 정합니다.',
  ],
  NP: [
    `현재 NP가 ${rec}임을 설명하고, 돌봄·격려가 잘 쓰인 최근 사례 1개를 인정합니다.`,
    '과보호·과잉개입으로 넘어가는 신호(대신 해 주기, 거절 못 함)만 짚고, 지금 수준 유지를 목표로 합니다.',
    '이번 주에는 NP를 키우거나 줄이지 않고, 도움을 준 뒤 한 걸음 물러선 순간 1번만 관찰해 적어 오게 합니다.',
  ],
  A: [
    `현재 A(어른)가 ${rec}임을 설명하고, 사실·판단이 잘 쓰인 최근 사례 1개를 정리합니다.`,
    '결론만 내리는 경향(7단계 쪽)과 계획 없이 흘러가는 경향(3단계 쪽)을 짚고, 유지가 목표임을 안내합니다.',
    '다른 자아 조율 전에 「지금 문제 한 줄」「한 가지 바꿀 목표」를 글로 적게 하고, 다음 면담 때 확인합니다.',
  ],
  FC: [
    `현재 FC가 ${rec}임을 설명하고, 웃거나 표현했던 최근 순간 1개를 짚습니다.`,
    '충동·제멋대로(7단계 쪽)와 재미·표현 회피(3단계 쪽) 신호를 구분해, 지금은 유지가 목표임을 안내합니다.',
    '이번 주에는 FC 단계를 바꾸지 않고, 의도적으로 웃거나 표현한 짧은 순간 1번만 기록해 오게 합니다.',
  ],
  AC: [
    `현재 AC가 ${rec}임을 설명하고, 경청·맞춤이 관계에 도움이 된 사례 1개를 인정합니다.`,
    '과순응·자기억압(7단계 쪽)과 독단·무시(3단계 쪽) 신호를 구분해, 지금 수준 유지를 목표로 합니다.',
    '이번 주에는 AC를 크게 바꾸지 않고, 맞춘 뒤 스스로에게 괜찮았는지 한 줄 메모하게 합니다.',
  ],
};

export const RECOMMENDED_CLIENT_THERAPY_INSTRUCTION =
  '내담자에게 아래 주제 중 하나만 골라 안내하세요. 「다음 면담까지 딱 한 번만 해 보면 된다」고 말해 주면 부담이 줄어듭니다. 권장구간이므로 크게 바꾸기보다, 지금 잘하는 방식을 일상 장면에서 한 번 더 써 보는 연습입니다.';

export const RECOMMENDED_CLIENT_THERAPY_EXAMPLES: Record<EgoScaleId, ClientTherapyExampleItem[]> = {
  CP: [
    {
      title: '원칙 한 줄 적기',
      playbook: buildClientTherapyPlaybook(
        '원칙 한 줄 적기',
        '바쁜 날에도 “내가 뭘 중요하게 여는지”를 한 줄로 적어 두고, 그걸 일상에서 한 번 되짚어 보는 연습이에요.',
        [
          '이번 주, 조금 마음에 남은 상황 하나만 떠올립니다. (예: 회의에서 말투가 거칠었던 순간)',
          '그때 내 기준을 「나는 …를 중요하게 본다」 한 문장으로 적어 봅니다.',
          '며칠 뒤 같은 문장을 다시 읽고, 도움이 됐던 때 / 애매했던 때를 각각 한 줄 적습니다.',
          '다음 상담 전, 그 문장을 소리 내어 한 번 읽고 “그대로 둘까?” 스스로에게 물어 봅니다.',
        ],
      ),
    },
    {
      title: '거절·선 긋기 한 문장 리허설',
      playbook: buildClientTherapyPlaybook(
        '거절·선 긋기 한 문장 리허설',
        '부탁이 왔을 때 바로 “네” 하기 전에, 짧게 선을 긋는 말을 미리 입에 붙여 두는 연습입니다. 관계를 끊는 게 아니라 부담을 줄이는 거예요.',
        [
          '최근 “참고 넘겼다”고 느낀 부탁 하나를 골라 봅니다.',
          '종이에 「오늘은 어렵습니다」「그건 제가 맡기 어렵습니다」처럼 나한테 맞는 짧은 문장을 적습니다.',
          '씻을 때나 출근길에 그 문장을 천천히 혼잣말로 한 번 읽어 봅니다.',
          '실제로 썼다면: 그때 상대 표정과 내 기분을 한 줄씩 메모합니다. 안 썼어도 “연습만 했다”고 적어도 됩니다.',
        ],
      ),
    },
    {
      title: '경청 후 질문 하나',
      playbook: buildClientTherapyPlaybook(
        '경청 후 질문 하나',
        '답을 먼저 내기보다, 상대 말을 한 번 더 확인하는 질문을 일상에서 딱 한 번 써 보는 연습입니다.',
        [
          '최근 내가 말을 끊었거나 결론부터 말했던 장면을 하나 떠올립니다.',
          '그때 대신 쓸 질문을 한 문장으로 적습니다. (예: 「○○ 말씀이신가요?」)',
          '이번 주 비슷한 대화가 오면, 그 질문을 한 번만 해 봅니다.',
          '대화가 끝난 뒤: 분위기가 어땠는지, 내가 덜 답답했는지 한 줄로 적습니다.',
        ],
      ),
    },
  ],
  NP: [
    {
      title: '칭찬·격려 한 마디',
      playbook: buildClientTherapyPlaybook(
        '칭찬·격려 한 마디',
        '힘들어 보이는 사람에게, 노력이나 장점을 짚어 주는 한 마디를 이번 주에 한 번 전해 보는 연습입니다.',
        [
          '요즘 마음이 무거워 보이는 사람 한 명을 떠올립니다.',
          '그 사람에게 할 말을 한 문장으로 적습니다. (예: 「요즘 많이 버티고 계시네요」)',
          '말하기 부담되면 문자나 쪽지로 보내도 됩니다.',
          '보낸 뒤: 내가 부담스러웠는지, 상대가 어떻게 받았는지 한 줄씩 적습니다.',
        ],
      ),
    },
    {
      title: '한 걸음 물러서기',
      playbook: buildClientTherapyPlaybook(
        '한 걸음 물러서기',
        '대신 해 주느라 지칠 때, “상대가 스스로 할 수 있는 만큼만” 남기고 한 걸음 뒤로 서 보는 연습입니다.',
        [
          '최근 내가 대신 해 준 일 하나를 골라 봅니다.',
          '그일에서 「상대가 할 수 있는 최소한」이 뭔지 한 줄로 적습니다.',
          '다음 비슷한 상황에서, 그 최소한만 남기고 개입을 줄여 봅니다.',
          '그날 밤: 상대 반응과 내 피로감(0~10)을 한 줄씩 적습니다.',
        ],
      ),
    },
    {
      title: '거절 연습(도움 맡기기)',
      playbook: buildClientTherapyPlaybook(
        '거절 연습(도움 맡기기)',
        '도와주고 싶은 마음은 두되, 이번만은 못 한다고 짧게 말해 보는 연습입니다. 소진을 막는 방법이에요.',
        [
          '「또 맡으면 힘들겠다」고 느꼈던 부탁 하나를 떠올립니다.',
          '「이번만은 어렵습니다」처럼 나한테 맞는 거절 문장을 적습니다.',
          '가능하면 그 문장을 실제로 한 번 말해 봅니다.',
          '그 후: 죄책감이 얼마나 있는지, 관계는 어땠는지 한 줄씩 적습니다.',
        ],
      ),
    },
  ],
  A: [
    {
      title: '문제·목표 한 줄씩 적기',
      playbook: buildClientTherapyPlaybook(
        '문제·목표 한 줄씩 적기',
        '머릿속이 복잡할 때, “지금 문제”와 “이번 주에 바꿀 한 가지”만 종이에 적어 보는 연습입니다.',
        [
          '요즘 제일 신경 쓰이는 일·관계를 한 문장으로 적습니다.',
          '그다음 줄에 「이번 주에 한 가지만 바꾸면」을 한 문장으로 적습니다.',
          '상담 시간에 읽어 주거나, 사진 찍어 메시지로 보내도 됩니다.',
          '일주일 뒤: 그 한 가지를 시도했는지 ○/△/× 로만 체크해도 됩니다.',
        ],
      ),
    },
    {
      title: '사실 확인 질문 하나',
      playbook: buildClientTherapyPlaybook(
        '사실 확인 질문 하나',
        '오해가 생기기 전에, 듣고 확인하는 질문을 대화에서 한 번만 써 보는 연습입니다.',
        [
          '최근 “그런 뜻이었나?” 하고 남은 일 하나를 골라 봅니다.',
          '내가 확인하지 않고 넘어간 부분을 한 줄로 적습니다.',
          '다음에 쓸 확인 질문을 적습니다. (예: 「○○ 말씀이신가요?」)',
          '비슷한 대화가 오면 그 질문을 한 번만 해 봅니다.',
        ],
      ),
    },
    {
      title: '감정·관계 한 줄 붙이기',
      playbook: buildClientTherapyPlaybook(
        '감정·관계 한 줄 붙이기',
        '조언이나 결론만 말하기 전에, 상대 감정을 한 줄 인정해 주는 말을 덧붙여 보는 연습입니다.',
        [
          '최근 내가 “정리해 줬다”고 느낀 대화 장면을 떠올립니다.',
          '그때 상대(또는 나) 감정을 단어 하나로 적습니다.',
          '말이나 메시지 끝에 「그때 많이 속상하셨겠어요」처럼 한 줄을 덧붙여 봅니다.',
          '보낸 뒤: 상대 반응과 내 편안함을 한 줄씩 적습니다.',
        ],
      ),
    },
  ],
  FC: [
    {
      title: '5분 즐거움·유머',
      playbook: buildClientTherapyPlaybook(
        '5분 즐거움·유머',
        '바쁜 하루에도 나를 웃게 하거나 가볍게 만드는 일을 5분만 일부러 넣어 보는 연습입니다.',
        [
          '부담 없는 즐거움 하나를 고릅니다. (짧은 영상, 산책, 좋아하는 노래 등)',
          '이번 주 달력에 5분짜리 자리를 하나 잡습니다.',
          '그날 실제로 5분만 해 봅니다.',
          '끝나고: 전보다 기분이 어땠는지 한 줄만 적습니다. 1~2번 더 해도 좋아요.',
        ],
      ),
    },
    {
      title: '하고 싶은 말 한 줄',
      playbook: buildClientTherapyPlaybook(
        '하고 싶은 말 한 줄',
        '입 안에만 두었던 말이나 가벼운 농담을, 마음 편한 상대에게 한 문장으로 꺼내 보는 연습입니다.',
        [
          '참았던 말·농담 하나를 떠올립니다.',
          '한 문장으로만 종이에 적습니다.',
          '믿을 수 있는 사람에게 말하거나, 메모 앱에 그대로 남깁니다.',
          '그날 밤: 후련함 / 부끄러움 중 어떤 쪽이 더 컸는지 한 줄 적습니다.',
        ],
      ),
    },
    {
      title: '웃음·표현 기록',
      playbook: buildClientTherapyPlaybook(
        '웃음·표현 기록',
        '이번 주에 자연스럽게 웃었거나 표현했던 순간을 하루 한 번만 적어, 웃음·표현이 있었는지 스스로 확인하는 연습입니다.',
        [
          '웃거나 표현했던 순간이 있으면 그날 밤 한 줄 메모합니다. 없어도 “없었다”고 적어도 됩니다.',
          '그때 무엇이 도움이 됐는지 한 단어를 붙입니다.',
          '주말에 메모 3줄만 다시 읽어 봅니다.',
          '상담 때 그중 한 가지만 입으로 꺼내 봅니다.',
        ],
      ),
    },
  ],
  AC: [
    {
      title: '경청·맞장구 한 번',
      playbook: buildClientTherapyPlaybook(
        '경청·맞장구 한 번',
        '상대 이야기를 끝까지 듣고, 짧은 맞장구를 한 번만 해 보는 연습입니다. 관계를 맞추는 AC를 키우는 방법이에요.',
        [
          '최근 내가 말을 끊었던 대화 하나를 떠올립니다.',
          '이번 주 비슷한 대화가 오면, 끝까지 듣고 「그랬구나」「힘들었겠다」처럼 한 번만 맞춥니다.',
          '대화가 끝난 뒤 상대 표정·말투 변화를 한 줄 적습니다.',
          '나는 덜 답답했는지도 한 줄 적습니다.',
        ],
      ),
    },
    {
      title: '타협안 한 가지 제안',
      playbook: buildClientTherapyPlaybook(
        '타협안 한 가지 제안',
        '싸우지 않으면서, “우리 둘 다 괜찮은 방법”을 한 문장으로 제안해 보는 연습입니다.',
        [
          '의견이 갈렸던 일 하나를 골라 봅니다.',
          '「우리 둘 다 괜찮은 방법은 ○○이다」를 한 문장으로 적습니다.',
          '가능하면 그 문장을 그대로 한 번 말해 봅니다.',
          '그날 밤: 분위기가 어떻게 바뀌었는지 한 줄 적습니다.',
        ],
      ),
    },
    {
      title: '맞춘 뒤 감정 체크',
      playbook: buildClientTherapyPlaybook(
        '맞춘 뒤 감정 체크',
        '참거나 맞춘 뒤 속이 불편할 때, 숫자와 한 줄 말로 내 상태를 알아차리는 연습입니다.',
        [
          '맞추거나 참았던 순간 하나를 떠올립니다.',
          '그 직후 기분을 0~10으로 적습니다.',
          '6 이상이면, 다음에 쓸 수 있는 말을 한 문장으로 미리 적어 둡니다.',
          '이번 주 그 문장을 한 번만 써 보고, 후기를 한 줄 남깁니다.',
        ],
      ),
    },
  ],
};

export function buildFallbackClientTherapyPlaybook(
  scaleId: EgoScaleId,
  title: string,
  sourceLine: string,
): ClientTherapyPlaybook {
  const focus = normalizeClientTherapyFocusLine(sourceLine);
  const { topicSummary, topicDetail, whySelfHelp, egoTherapyImpact, expectedEffects } =
    buildFallbackTopicPresentation(scaleId, title, sourceLine);
  const acDomineeringSteps = isAcDomineeringLanguageMeasure(sourceLine)
    ? [
        `나는 이번 주 이렇게 해 보기로 합니다: ${focus}`,
        '「멋대로 해」나 「손해 본다」가 막 나오려던 대화 하나를 떠올리고, 해볼 날·상대를 정합니다.',
        '그 순간에 실천 주제 요약의 대체 문장 중 하나만 골라 말해 봅니다. 어색해도 괜찮아요.',
        '그날 저녁, 바꿔 말한 문장 / 상대 반응 / 내 기분(0~10)을 한 줄씩 적어 둡니다.',
      ]
    : [
        `나는 이번 주 이렇게 해 보기로 합니다: ${focus}`,
        '그걸 해볼 날·시간·상대를 정합니다. (예: 목요일 점심 뒤, 동료와 대화할 때)',
        '그 순간에 위 내용을 딱 한 번만 해 봅니다. 어색해도 괜찮아요.',
        '그날 저녁, 메모장에 「뭘 했는지 / 상대 반응 / 내 기분」을 한 줄씩 적어 둡니다.',
      ];

  return {
    purpose: buildFallbackPracticePurpose(title, sourceLine),
    topicSummary,
    topicDetail,
    whySelfHelp,
    egoTherapyImpact,
    expectedEffects,
    steps: acDomineeringSteps,
    scenarios: buildFallbackClientTherapyPracticalScenarios(scaleId, title, sourceLine),
  };
}
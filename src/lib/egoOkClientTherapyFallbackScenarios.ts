import type { EgoScaleId } from '@/lib/egoOkScoring';
import type { ClientTherapyPracticalScenario } from '@/lib/egoOkClientTherapyPracticalScenarios';

function scenarioSeed(title: string, sourceLine: string): number {
  const seed = `${title}\u0001${sourceLine}`.trim();
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) >>> 0;
  return h;
}

function pickVariant<T>(items: T[], title: string, sourceLine: string): T {
  return items[scenarioSeed(title, sourceLine) % items.length]!;
}

const GENERIC_SCENARIO_VARIANTS: ClientTherapyPracticalScenario[][] = [
  [
    {
      mode: 'dialogue',
      heading: '저녁 식사 자리',
      setup: '가족이 일상 이야기를 주고받는 중, 평소 습관이 나오기 쉬운 순간입니다.',
      beats: [
        { direction: '숟가락을 내려놓고 상대 얼굴을 잠깐 본다.' },
        { speaker: '상대', line: '요즘 너 왜 그렇게 예민해?' },
        {
          speaker: '나',
          direction: '실천 안내에서 정한 말로',
          line: '내가 예민했다기보다, 그때는 이렇게 말하고 싶었어.',
        },
        { direction: '대화 톤이 조금 누그러졌는지 확인한다.' },
      ],
    },
    {
      mode: 'solo',
      heading: '잠들기 전 메모',
      beats: [{ speaker: '나(메모)', line: '뭘 했는지 / 상대 반응 / 내 기분' }],
    },
  ],
  [
    {
      mode: 'dialogue',
      heading: '출근길 카톡',
      setup: '문장으로만 연습하기 어려운 주제를 메시지 한 통으로 시도합니다.',
      beats: [
        { speaker: '상대(메시지)', line: '이거 오늘 중으로 꼭 해 줘.' },
        {
          speaker: '나',
          direction: '바로 답장 전 한 번 읽고',
          line: '확인했어요. ○시까지는 여기까지 가능해요.',
        },
        { speaker: '상대(메시지)', line: '알겠어, 그럼 그렇게 하자.' },
      ],
    },
    {
      mode: 'action',
      heading: '보내기 전 한 박자',
      beats: [{ direction: '전송 버튼 누르기 전, 실천 안내 문장을 소리 내어 한 번 읽기' }],
    },
  ],
  [
    {
      mode: 'dialogue',
      heading: '팀 회의 끝 무렵',
      setup: '여러 사람이 있는 자리에서 한 번만 시도합니다.',
      beats: [
        { speaker: '상대', line: '그래서 결론이 뭐야?' },
        { speaker: '나', direction: '목소리 높이지 않고', line: '지금 정리하면, A안으로 가자는 거 맞죠?' },
        { speaker: '상대', line: '응, 그렇게 하자.' },
      ],
    },
    {
      mode: 'solo',
      heading: '회의 후 엘리베이터',
      beats: [{ speaker: '나(혼잣말)', line: '한 번만 해도 됐다. 다음엔 더 짧게.' }],
    },
  ],
  [
    {
      mode: 'action',
      heading: '전화 받기 전',
      setup: '말문이 막히기 쉬운 순간, 행동만 먼저 바꿔 봅니다.',
      beats: [
        { direction: '벨이 울리면 바로 받지 않고 한 번 숨 쉰 뒤 수화기를 든다.' },
        { speaker: '나', line: '여보세요, ○○입니다.' },
        { direction: '실천 안내에 맞는 문장을 통화 중 한 번만 사용한다.' },
      ],
    },
    {
      mode: 'solo',
      heading: '통화 종료 후',
      beats: [{ speaker: '나(메모)', line: '쓴 문장 / 상대 반응 / 다음에 바꿀 점' }],
    },
  ],
  [
    {
      mode: 'dialogue',
      heading: '카페에서 만난 친구',
      setup: '마음 편한 사람과 먼저 연습합니다.',
      beats: [
        { speaker: '상대', line: '요즘 뭐 좀 힘들어.' },
        {
          speaker: '나',
          direction: '조언보다 듣기를 먼저',
          line: '많이 힘들었겠다. 어떤 부분이 제일 버거웠어?',
        },
        { speaker: '상대', line: '그냥 네가 물어봐 줘서 좀 나아.' },
      ],
    },
  ],
  [
    {
      mode: 'dialogue',
      heading: '부모님·가족과 전화',
      setup: '가까운 사이일수록 옛 습관이 나오기 쉬운 통화입니다.',
      beats: [
        { speaker: '상대', line: '그래서 네가 어떻게 할 건데?' },
        {
          speaker: '나',
          direction: '실천 주제에 맞게 톤 조절',
          line: '지금은 이렇게 생각하고 있어. 듣고 싶은 말이 있어?',
        },
        { direction: '통화가 끊긴 뒤, 목소리가 평소보다 덜 거칠었는지 돌아본다.' },
      ],
    },
    {
      mode: 'solo',
      heading: '그날 밤',
      beats: [{ speaker: '나(메모)', line: '한 번 시도 / 상대 반응 / 내 기분(0~10)' }],
    },
  ],
];

function scenariosCpRebukeListen(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'dialogue',
      heading: '목요일 점심 뒤, 동료와',
      setup: '즉석 질책·명령조가 나오기 쉬운 대화입니다.',
      beats: [
        { direction: '동료가 조심스럽게 말을 꺼냅니다.' },
        { speaker: '상대', line: '아까 말 너무 세게 했지? 좀 상처됐어.' },
        {
          speaker: '나',
          direction: '한 박자 멈추고, 목소리를 낮춤',
          line: '지금 ○○ 말씀이신가요? 어떤 부분이 거슬렸는지 듣고 싶어요.',
        },
        { speaker: '상대', direction: '잠깐 고개를 끄덕임', line: '…응, 그 부분이었어.' },
      ],
    },
    {
      mode: 'solo',
      heading: '그날 저녁 메모',
      beats: [
        {
          speaker: '나(메모)',
          line: '뭘 했는지: 확인 질문 한 번 / 상대 반응: 말이 길어짐 / 내 기분: 덜 답답',
        },
      ],
    },
  ];
}

function scenariosAvoidanceResponsibility(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'dialogue',
      heading: '결정이 미뤄지는 회의',
      setup: '「아무려면 어때」 식 회피가 나오기 쉬운 자리입니다.',
      beats: [
        { speaker: '상대', line: '어차피 아무려면 어때, 나중에 보면 되지 않아?' },
        {
          speaker: '나',
          direction: '비난 없이 사실만 짚으며',
          line: '넘기기 전에, 이번 주에 우리가 맡기로 한 한 가지부터 정하자.',
        },
        { speaker: '상대', line: '…그래, 그럼 금요일까지 내가 초안 만들게.' },
      ],
    },
    {
      mode: 'solo',
      heading: '회의 직후',
      beats: [{ speaker: '나(메모)', line: '회피 말 대신 쓴 문장 / 분위기 변화 / 내 부담(0~10)' }],
    },
  ];
}

function scenariosBalancedFeedbackNpCp(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'dialogue',
      heading: '걱정만 하던 전화',
      setup: '침묵·걱정 반복 대신 기대와 피드백을 한 문장으로 넣습니다.',
      beats: [
        { speaker: '상대', line: '요즘 너 무슨 일 있는 거 아니야? 계속 걱정돼.' },
        {
          speaker: '나',
          direction: '감사함 먼저, 기대는 구체적으로',
          line: '걱정해 줘서 고마워. 이번 주엔 ○○만 해보려고, 끝나면 알려줄게.',
        },
        { speaker: '상대', line: '알았어, 필요하면 말해.' },
      ],
    },
    {
      mode: 'action',
      heading: '걱정 대신 피드백 한 줄',
      beats: [
        {
          direction: '과한 보호 말 대신, 「내가 스스로 해볼게 / 이렇게 도와주면 좋아」 중 하나를 문자로 보내기',
        },
      ],
    },
  ];
}

function scenariosTwoChair(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'solo',
      heading: '집에서 두 의자 연습 (10분)',
      setup: '상대 입장을 먼저 말해 보며 비판 강도를 낮춰 봅니다.',
      beats: [
        { direction: '의자 A에 앉아, 오늘 있었던 일을 한 문장으로 말한다.' },
        { direction: '의자 B로 옮겨 앉아, 상대 입장에서 「나라면 ○○ 했을 것 같아」 한 문장.' },
        { speaker: '나(의자 A)', line: '그렇게 보일 수도 있겠다. 나는 ○○ 때문에 그랬어.' },
        { direction: '메모에 상대 입장 한 줄과 내가 바꿀 말 한 줄만 적는다.' },
      ],
    },
    {
      mode: 'dialogue',
      heading: '연습 다음 날 실제 대화',
      beats: [
        { speaker: '상대', line: '어제 왜 그렇게 말했어?' },
        {
          speaker: '나',
          direction: '두 의자에서 연습한 문장으로',
          line: '네 입장도 들어보니까, 나는 이렇게 말하고 싶어.',
        },
      ],
    },
  ];
}

function scenariosCpEnergyStep(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'dialogue',
      heading: '오늘 CP 톤 한 단계만 낮추기',
      setup: '권장 구간을 목표로, 말투만 오늘 하루 조절해 봅니다.',
      beats: [
        { direction: '말하기 전, 속으로 「지금 CP를 한 단계만」 떠올린다.' },
        { speaker: '상대', line: '그건 좀 아니지 않아?' },
        {
          speaker: '나',
          direction: '평소보다 짧고 낮게',
          line: '그 부분은 내 생각이 달라. ○○ 근거로 이렇게 보고 있어.',
        },
        { speaker: '상대', line: '음, 그렇게 보면 이해돼.' },
      ],
    },
    {
      mode: 'solo',
      heading: '하루 끝 체크',
      beats: [
        {
          speaker: '나(메모)',
          line: 'CP 조절 한 순간 / 평소와 다른 점 / 내일 한 번 더 해볼 장면',
        },
      ],
    },
  ];
}

function scenariosAcDomineering(): ClientTherapyPracticalScenario[] {
  return [
    {
      mode: 'dialogue',
      heading: '의견이 엇갈릴 때 말 바꿔 보기',
      setup: '평소라면 「멋대로 해」「손해 본다」가 나오기 쉬운 순간입니다.',
      beats: [
        { speaker: '상대', line: '그냥 내가 하던 대로 하면 안 돼?' },
        {
          speaker: '나',
          direction: '압박 대신 선택지 제시',
          line: '네 생각은 어때? 나는 이렇게 하고 싶어.',
        },
        { speaker: '상대', line: '음, 그럼 한번 그렇게 해 보자.' },
      ],
    },
    {
      mode: 'solo',
      heading: '그날 저녁',
      beats: [{ speaker: '나(메모)', line: '바꿔 말한 문장 / 상대 반응 / 내 기분(0~10)' }],
    },
  ];
}

/** 검사 측정·fallback 주제별 서로 다른 실전예제 */
export function buildFallbackClientTherapyPracticalScenarios(
  scaleId: EgoScaleId,
  title: string,
  sourceLine: string,
): ClientTherapyPracticalScenario[] {
  const hay = `${title} ${sourceLine}`;

  if (/멋대로 해/.test(sourceLine) && /손해 본다/.test(sourceLine)) {
    return scenariosAcDomineering();
  }

  if (/질책|손가락질|명령|경청|확인 질문/.test(hay)) {
    return scenariosCpRebukeListen();
  }

  if (/회피|무책임|아무려면|까지것|의견을 말해/.test(hay)) {
    return scenariosAvoidanceResponsibility();
  }

  if (/과잉|보호|침묵|걱정|피드백|기대/.test(hay)) {
    return scenariosBalancedFeedbackNpCp();
  }

  if (/두 의자/.test(hay)) {
    return scenariosTwoChair();
  }

  if (/권장구간|권장 구간|한 단계|에너지.*조절|조절합니다/.test(hay)) {
    return scenariosCpEnergyStep();
  }

  const generic = pickVariant(GENERIC_SCENARIO_VARIANTS, title, sourceLine);
  if (scaleId === 'NP' && /물러|과보호|대신/.test(hay)) {
    return generic.map((sc, i) =>
      i === 0 && !sc.setup
        ? { ...sc, setup: 'NP 돌봄을 유지하되, 한 걸음 물러서는 연습입니다.' }
        : sc,
    );
  }

  return generic;
}
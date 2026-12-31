/** 자율치료 안내 「실전예제」 — 혼자 / 대화 / 행동 장면 대본 */

export type ClientTherapyScenarioMode = 'solo' | 'dialogue' | 'action';

export type ClientTherapyScenarioBeat = {
  speaker?: string;
  /** 상황·행동 지문 */
  direction?: string;
  /** 대사·혼잣말·메모 */
  line?: string;
  /** 지문·대사 합본 (direction/line 없을 때 파싱) */
  text?: string;
};

export type ClientTherapyPracticalScenario = {
  mode: ClientTherapyScenarioMode;
  heading: string;
  setup?: string;
  beats: ClientTherapyScenarioBeat[];
};

export const CLIENT_THERAPY_SCENARIO_MODE_LABEL: Record<ClientTherapyScenarioMode, string> = {
  solo: '혼자',
  dialogue: '대화',
  action: '행동',
};

export const CLIENT_THERAPY_PRACTICAL_SCENARIOS: Record<string, ClientTherapyPracticalScenario[]> = {
  '원칙 한 줄 적기': [
    {
      mode: 'solo',
      heading: '회의 직후, 한 줄로 기준 적기',
      setup: '말투가 거칠었던 순간을 떠올린 뒤 메모 앱을 엽니다.',
      beats: [
        { speaker: '나(혼잣말)', text: '나는 상대를 깎아내리기보다 사실을 맞추는 걸 중요하게 본다.' },
        { text: '(한 문장만 적고 저장. 다음 날 같은 문장을 읽으며 「그때도 이 기준이면 뭐가 달랐을까?」 한 줄 추가)' },
      ],
    },
  ],
  '거절·선 긋기 한 문장 리허설': [
    {
      mode: 'dialogue',
      heading: '추가 업무 부탁이 왔을 때',
      setup: '평소엔 바로 「네」 했던 상황. 이번엔 미리 적어 둔 문장을 씁니다.',
      beats: [
        { speaker: '상대', text: '이번 것도 부탁해도 될까? 시간 좀 써줘.' },
        { speaker: '나', text: '마음은 도와주고 싶은데, 오늘은 어렵습니다. 내일 오전에 짧게만 볼게요.' },
        { speaker: '상대', text: '알겠어, 그럼 내일 보자.' },
        { text: '(관계가 끊긴 게 아니라 부담만 줄인 경험으로 남기기)' },
      ],
    },
    {
      mode: 'solo',
      heading: '출근길 리허설',
      beats: [
        { speaker: '나(소리 내어)', text: '그건 제가 맡기 어렵습니다.' },
        { text: '(어색해도 두 번만 읽고, 실제 장면 전 긴장을 조금 낮춥니다)' },
      ],
    },
  ],
  '경청 후 질문 하나': [
    {
      mode: 'dialogue',
      heading: '설명이 길어질 때 확인 질문',
      setup: '결론부터 말하려다 한 박자 멈춥니다.',
      beats: [
        { speaker: '상대', text: '그래서 결국 그쪽이 잘못한 거고, 우리는 그냥 넘어가면 안 돼.' },
        { speaker: '나', text: '○○ 때문에 화가 나신 거고, 그 부분부터 맞춰 보면 된다는 말씀이신가요?' },
        { speaker: '상대', text: '…맞아, 일단 그거부터 얘기하자.' },
      ],
    },
  ],
  '칭찬·격려 한 마디': [
    {
      mode: 'dialogue',
      heading: '힘들어 보이는 동료에게',
      beats: [
        { speaker: '나', text: '요즘 많이 버티고 계시네요. 혼자 끙끙 안 하으셔도 돼요.' },
        { speaker: '상대', text: '고마워, 사실 좀 지쳤어.' },
        { text: '(대신 해 주지 않고 말로만 NP를 쓴 장면)' },
      ],
    },
  ],
  '한 걸음 물러서기': [
    {
      mode: 'action',
      heading: '대신 해 주려다 멈추기',
      setup: '상대가 슬쩍 도움을 요청하는 순간.',
      beats: [
        { speaker: '상대', line: '이거 네가 해 주면 금방 끝나지 않아?' },
        {
          speaker: '나',
          direction: '손을 뻗지 않고, 할 수 있는 최소만 안내',
          line: '첫 단계는 여기까지니까, 여기까지만 해 봐. 막히면 그때 불러줘.',
        },
        { direction: '책상에 앉은 채, 상대가 직접 클릭·작성하게 둠' },
      ],
    },
    {
      mode: 'solo',
      heading: '그날 밤 체크',
      beats: [
        { speaker: '나(메모)', text: '상대 반응: 처음엔 당황했지만 끝까지 해냄 / 내 피로: 8→5' },
      ],
    },
  ],
  '거절 연습(도움 맡기기)': [
    {
      mode: 'dialogue',
      heading: '또 맡기면 힘들 때',
      beats: [
        { speaker: '상대', text: '이번 주말에만 대신 봐줄 수 있어?' },
        { speaker: '나', text: '이번만은 어렵습니다. 대신 월요일에 같이 방법만 짚어줄게요.' },
        { text: '(죄책감이 와도 「선을 그었다」는 한 줄을 메모)' },
      ],
    },
  ],
  '문제·목표 한 줄씩 적기': [
    {
      mode: 'solo',
      heading: '복잡할 때 종이 두 줄',
      beats: [
        { speaker: '나(적기)', text: '지금 문제: 상사와 일정이 계속 밀린다.' },
        { speaker: '나(적기)', text: '이번 주 목표: 일정 충돌 나는 날 하나만 미리 공유한다.' },
        { text: '(상담 전에 사진 찍어 두거나 소리 내어 읽기)' },
      ],
    },
  ],
  '사실 확인 질문 하나': [
    {
      mode: 'dialogue',
      heading: '카톡 오해가 생기기 전',
      beats: [
        { speaker: '상대(메시지)', text: '그래서 네가 먼저 연락 안 한 거지?' },
        { speaker: '나', text: '제가 연락을 안 했다는 뜻인가요, 아니면 답이 늦었다는 뜻인가요?' },
        { speaker: '상대', text: '아, 답이 하루 늦은 거였어.' },
      ],
    },
  ],
  '감정·관계 한 줄 붙이기': [
    {
      mode: 'dialogue',
      heading: '조언 전에 감정 한 줄',
      beats: [
        { speaker: '상대', text: '그냥 다 포기하고 싶어.' },
        { speaker: '나', text: '많이 지치신 것 같아요. (한 박자) 그럼 이번 주에 손댈 수 있는 건 뭐가 있을까요?' },
        { text: '(정리만 하지 않고 감정을 먼저 받아 준 대화)' },
      ],
    },
  ],
  '5분 즐거움·유머': [
    {
      mode: 'action',
      heading: '5분만 의도적으로 쉬기',
      beats: [
        { text: '(알람 5분) 좋아하는 짧은 영상 한 편 또는 창밖 보기' },
        { speaker: '나(혼잣말)', text: '바쁘다고 웃음까지 막을 필요는 없네.' },
        { text: '(끝나고 기분 한 줄 메모: 「조금 가벼움」)' },
      ],
    },
  ],
  '하고 싶은 말 한 줄': [
    {
      mode: 'dialogue',
      heading: '안전한 친구에게',
      beats: [
        { speaker: '나', text: '사실 그때 좀 서운했어. 농담처럼 말했지만 진짜였어.' },
        { speaker: '상대', text: '몰랐네, 미안.' },
        { text: '(한 문장만 꺼내 FC 표현을 되살린 장면)' },
      ],
    },
  ],
  '웃음·표현 기록': [
    {
      mode: 'solo',
      heading: '하루 끝 한 줄 로그',
      beats: [
        { speaker: '나(메모)', text: '오늘: 회의 전에 동료 농담에 웃음 / 도움: 가벼운 대화' },
        { text: '(없는 날은 「없었다」만 적어도 됨)' },
      ],
    },
  ],
  '경청·맞장구 한 번': [
    {
      mode: 'dialogue',
      heading: '끝까지 듣고 맞장구',
      beats: [
        { speaker: '상대', text: '요즘 집안일이랑 회사가 동시에 터져서…' },
        { text: '(나: 끼어들지 않고 끝까지 듣기)' },
        { speaker: '나', text: '그랬구나, 정말 힘들었겠다.' },
        { speaker: '상대', text: '들어줘서 고마워.' },
      ],
    },
  ],
  '타협안 한 가지 제안': [
    {
      mode: 'dialogue',
      heading: '의견이 갈릴 때 한 문장 제안',
      beats: [
        { speaker: '상대', text: '무조건 내 방식으로 가야 해.' },
        { speaker: '나', text: '우리 둘 다 괜찮은 방법은, 이번 주는 A로 하고 다음은 B로 해 보는 거예요.' },
        { text: '(싸우지 않고 AC로 제안한 장면)' },
      ],
    },
  ],
  '맞춘 뒤 감정 체크': [
    {
      mode: 'dialogue',
      heading: '맞춘 직후',
      beats: [
        { speaker: '상대', text: '그럼 네가 그렇게 해 줘.' },
        { speaker: '나', text: '알겠어. (대화는 맞춤)' },
        { text: '(대화 끝나고 잠깐 화장실에서)' },
        { speaker: '나(혼잣말)', text: '지금 기분 7/10. 다음엔 「오늘은 어렵다」고 한 줄 말해 보자.' },
      ],
    },
  ],
};

/** 검사 측정·fallback 주제용 기본 시나리오 (권장 15종은 위 맵 사용) */
export function buildFallbackClientTherapyPracticalScenarios(
  title: string,
  sourceLine: string,
): ClientTherapyPracticalScenario[] {
  if (/멋대로 해/.test(sourceLine) && /손해 본다/.test(sourceLine)) {
    return [
      {
        mode: 'dialogue',
        heading: '의견이 엇갈릴 때 말 바꿔 보기',
        setup: '평소라면 「멋대로 해」「손해 본다」가 나오기 쉬운 순간입니다.',
        beats: [
          { speaker: '상대', text: '그냥 내가 하던 대로 하면 안 돼?' },
          { speaker: '나', text: '네 생각은 어때? 나는 이렇게 하고 싶어.' },
          { speaker: '상대', text: '음, 그럼 한번 그렇게 해 보자.' },
        ],
      },
      {
        mode: 'solo',
        heading: '그날 저녁',
        beats: [
          { speaker: '나(메모)', text: '바꿔 말한 문장: … / 상대 반응: … / 내 기분(0~10): …' },
        ],
      },
    ];
  }

  if (/질책|손가락질|명령/.test(sourceLine)) {
    return [
      {
        mode: 'dialogue',
        heading: '목요일 점심 뒤, 동료와',
        setup: '즉석 질책·명령조가 나오기 쉬운 대화입니다.',
        beats: [
          { direction: '동료가 조심스럽게 말을 꺼냅니다.' },
          { speaker: '상대', line: '아까 말 너무 세게 했지? 좀 상처됐어.' },
          { speaker: '나', direction: '한 박자 멈추고, 목소리를 낮춤', line: '지금 ○○ 말씀이신가요? 어떤 부분이 거슬렸는지 듣고 싶어요.' },
          { speaker: '상대', direction: '잠깐 고개를 끄덕임', line: '…응, 그 부분이었어.' },
        ],
      },
      {
        mode: 'solo',
        heading: '그날 저녁 메모',
        beats: [
          { speaker: '나(메모)', text: '뭘 했는지: 확인 질문 한 번 / 상대 반응: 말이 길어짐 / 내 기분: 덜 답답' },
        ],
      },
    ];
  }

  const focus = sourceLine.replace(/^•\s*/, '').trim();
  const situationHint =
    focus.length > 0 ? focus.replace(/[.。]$/, '') : '일상에서 한 번만 옮겨 볼 장면';

  return [
    {
      mode: 'dialogue',
      heading: `「${title}」 — 대화로 한 번`,
      setup: `${situationHint}. 실천 안내에 맞는 말·태도로 딱 한 번만 시도합니다.`,
      beats: [
        { direction: '평소처럼 말이 빨리 오가던 자리. 숨을 고르고 한 박자 멈춥니다.' },
        { speaker: '상대', line: '그건 왜 그렇게 처리한 거야?' },
        {
          speaker: '나',
          direction: '실천 안내에서 정한 말투·문장으로',
          line: '지금 ○○ 말씀이신가요? 좀 더 듣고 싶어요.',
        },
        { direction: '대화가 끝난 뒤, 상대 표정과 내 몸 느낌을 잠깐 떠올립니다.' },
      ],
    },
    {
      mode: 'action',
      heading: '말 없이 할 수 있는 작은 행동',
      beats: [
        {
          direction: '말하기 전 — 한 박자 멈추기, 숨 고르기, 메모 앱 열기 등 실천 안내에 맞는 작은 행동 하나',
        },
      ],
    },
    {
      mode: 'solo',
      heading: '그날 저녁',
      beats: [
        { speaker: '나(메모)', text: '뭘 했는지: …' },
        { speaker: '나(메모)', text: '상대 반응: …' },
        { speaker: '나(메모)', text: '내 기분: …' },
      ],
    },
  ];
}
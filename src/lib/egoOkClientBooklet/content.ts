import type {
  BookletPageModel,
  BookletScaleId,
  BookletValidityStatus,
  ClientBooklet,
  ClientBookletProfile,
} from '@/lib/egoOkClientBooklet/types';

const SCALE_NAME: Record<BookletScaleId, string> = {
  CP: '기준을 세우는 마음 (CP)',
  NP: '돌보는 마음 (NP)',
  A: '현실을 살피는 마음 (A)',
  FC: '자유롭게 노는 마음 (FC)',
  AC: '맞추려는 마음 (AC)',
};

const STATUS_KO: Record<BookletValidityStatus, string> = {
  normal: '안정',
  caution: '살펴보기',
  invalid: '다시 확인',
};

function rawOf(profile: ClientBookletProfile, id: BookletScaleId): number {
  return profile.scales.find((scale) => scale.id === id)?.raw ?? 0;
}

function band(raw: number): 'low' | 'mid' | 'high' {
  if (raw >= 33) return 'high';
  if (raw <= 22) return 'low';
  return 'mid';
}

function loudest(profile: ClientBookletProfile): BookletScaleId {
  return [...profile.scales].sort((a, b) => b.raw - a.raw)[0]?.id ?? 'A';
}

function quietest(profile: ClientBookletProfile): BookletScaleId {
  return [...profile.scales].sort((a, b) => a.raw - b.raw)[0]?.id ?? 'AC';
}

function validityLead(status: BookletValidityStatus): string {
  if (status === 'invalid') {
    return '이번 응답은 서로 많이 어긋나 있습니다. 잘못했다는 뜻이 아닙니다. 컨디션이 흔들린 날의 답으로 보고, 이 지도로 결론을 내리기보다 쉬었다가 다시 살펴보는 편이 안전합니다.';
  }
  if (status === 'caution') {
    return '일부 답이 한쪽으로 기울어 있습니다. 틀린 사람이라는 뜻이 아니라, 긴장하거나 잘 보이려는 마음이 섞였을 수 있습니다. 점수는 참고로 두고, 몸과 하루의 속도를 함께 봐 주세요.';
  }
  return '이번 응답은 대체로 고르게 이어집니다. 점수는 성적표가 아니라 요즘의 내면 날씨입니다. 높고 낮음으로 자신을 채점하지 말고, 어떤 목소리가 자주 나오는지 알아차리는 데 쓰면 됩니다.';
}

function scaleStory(id: BookletScaleId, raw: number): { excess: string; lack: string; coach: string } {
  const level = band(raw);
  const stories: Record<BookletScaleId, { high: string; mid: string; low: string; coach: string }> = {
    CP: {
      high: '기준과 책임이 또렷해 일이 흐트러지지 않게 붙잡는 힘이 있습니다. 다만 그 기준이 나와 타인에게 채찍이 되면, 쉬어도 되는 순간까지 느슨해지지 않습니다.',
      mid: '해야 할 일과 지켜도 되는 선의 균형이 대체로 있습니다. 급할 때만 말이 날카로워질 수 있으니, 그 한 박자를 알아차리면 충분합니다.',
      low: '규칙을 느슨히 두는 편이라 숨 쉴 공간은 있습니다. 대신 마감이나 약속 앞에서 “나중에”가 반복되면, 작은 기준 하나를 글로 고정하는 편이 마음을 덜 흔듭니다.',
      coach: '오늘 지킬 기준은 하나만 고르고, 나머지는 “충분함”으로 내려놓습니다.',
    },
    NP: {
      high: '사람을 챙기고 분위기를 부드럽게 하는 힘이 큽니다. 돌봄이 과하면 내 피로를 뒤로 미루게 되니, 돕는 말 앞에 “나도 괜찮은가”를 한 번 묻습니다.',
      mid: '필요할 때 따뜻하고, 매번 다 안아 주지 않아도 관계가 유지됩니다. 이 중간 지대가 오래 가기 좋습니다.',
      low: '거리 두기가 먼저 나와 감정 소모는 적을 수 있습니다. 가까운 사람에게 짧은 인정 한 문장만 보태도, 관계가 덜 건조해집니다.',
      coach: '하루 한 번, 나를 포함한 누군가에게 비난 없는 문장 하나를 건넵니다.',
    },
    A: {
      high: '사실과 선택을 차근히 보는 힘이 있습니다. 분석이 길어지면 느낌이 뒤로 밀리니, 결론 전에 “나는 무엇을 원하지?”를 한 줄만 적습니다.',
      mid: '상황 파악과 감정 사이에서 왔다 갔다 할 수 있는 유연함이 있습니다. 결정이 필요할 땐 정보 두 가지와 마음 한 가지면 충분합니다.',
      low: '즉흥이 삶을 가볍게 만듭니다. 중요한 약속만은 시각과 장소를 한 줄로 남겨, 나중에 자신을 탓하는 고리를 줄입니다.',
      coach: '선택 전 60초, 사실 하나와 바람 하나를 나눠 적습니다.',
    },
    FC: {
      high: '호기심과 놀이 에너지가 관계를 밝힙니다. 가벼운 말이 상대에게는 무겁게 닿을 수 있으니, 농담 전에 표정을 한 번 봅니다.',
      mid: '재미와 절제가 같이 있습니다. 지칠 때 일부러 작은 즐거움 하나를 일정에 넣으면 이 목소리가 마르지 않습니다.',
      low: '신중함이 사고를 줄입니다. 다만 기쁨을 미루기 쉬우니, 10분짜리 좋아하는 일을 의무 사이에 끼워 넣습니다.',
      coach: '이번 주 즐거운 일 하나를 미리 달력에 적고, 미루지 않고 실행합니다.',
    },
    AC: {
      high: '맞추고 배려하는 힘이 갈등을 줄입니다. 거절이 어려우면 내 필요가 사라지니, “지금은 어렵다”를 완전한 거절이 아닌 속도 조절로 연습합니다.',
      mid: '협력과 자기 의견이 같이 있습니다. 눈치를 보기 시작한 날에는 원하는 것을 한 문장으로 먼저 말해 봅니다.',
      low: '눈치에 덜 끌려 자기 속도를 지킵니다. 함께하는 자리에서는 상대 문장을 한 번 되풀이해 주면, 독단으로 오해받지 않습니다.',
      coach: '부탁을 받을 때 바로 답하지 않고, “잠시 생각하고 말할게요”를 허용합니다.',
    },
  };
  const story = stories[id];
  const body = level === 'high' ? story.high : level === 'low' ? story.low : story.mid;
  return { excess: body, lack: `이번 합계는 ${raw}점입니다.`, coach: story.coach };
}

function page(no: number, chapter: string, title: string, blocks: BookletPageModel['blocks']): BookletPageModel {
  return { no, chapter, title, blocks };
}

export function buildClientBooklet(profile: ClientBookletProfile): ClientBooklet {
  const loud = loudest(profile);
  const quiet = quietest(profile);
  const v = profile.validity;
  const ok = profile.ok;

  const pages: BookletPageModel[] = [
    page(1, '표지', '지금의 내 마음을 돌보는 지도', [
      {
        type: 'p',
        text: `${profile.clientName} 님의 이고-오케이 99문항 마음 지도입니다. 검사에 답한 날은 ${profile.reportDate} 기준으로 이 글을 읽습니다.`,
      },
      {
        type: 'p',
        text: '이 글은 당신을 평가하거나 순위를 매기지 않습니다. 점수는 고정된 성적표가 아니라, 요즘 내 안에서 어떤 목소리가 자주 나오는지 보여주는 날씨입니다.',
      },
      {
        type: 'box',
        title: '한 장씩 넘기는 약속',
        lines: [
          '잘한 마음, 못한 마음으로 나누지 않습니다.',
          '높은 점수는 재능일 수도, 지친 버팀일 수도 있습니다.',
          '낮은 점수는 부족이 아니라 지금 조용한 목소리입니다.',
          '읽다 불편하면 그 페이지를 접어 두고, 편한 장부터 돌아와도 됩니다.',
        ],
      },
    ]),
    page(2, '안내', '이 보고서를 읽는 법', [
      {
        type: 'p',
        text: '총 99문항 가운데 90문항은 이고그램 다섯 자아와 오케이그램(나와 타인)을 묻고, 9문항은 응답이 그날의 마음을 얼마나 고르게 담았는지 살핍니다. 성격의 정답이 아니라 돌봄의 출발점입니다.',
      },
      {
        type: 'p',
        text: '앞부분은 응답 태도를, 가운데는 다섯 목소리와 관계의 시선을, 뒷부분은 일상에서 바로 쓰는 작은 연습을 담습니다. 한 페이지에 결론을 몰아넣지 않았으니, 여백은 당신의 메모를 위해 비워 둔 것입니다.',
      },
      {
        type: 'box',
        title: '읽기 속도',
        lines: [
          '한 번에 다 끝내지 않아도 됩니다. 하루 두 장도 충분합니다.',
          '문장에 밑줄을 긋기보다, “이건 요즘의 나” 한 줄만 적습니다.',
          '상담 시간에 가져가면, 상담자는 점수보다 당신이 표시한 문장을 먼저 봅니다.',
        ],
      },
    ]),
    page(3, '1장', '나의 응답 태도 살펴보기', [
      { type: 'p', text: validityLead(v.overall) },
      {
        type: 'p',
        text: '타당도 9문항은 10번부터 90번까지 10문항 간격으로 놓여 있습니다. 성실도(20·50·80번)는 문항을 읽고 답했는지, 바람직성(10·40·70번)은 나를 너무 단정하게 보이려 했는지, 비전형(30·60·90번)은 드문 경험에 과하게 기울었는지, 일관성은 서로 반대되는 말에 같이 세게 답하지 않았는지를 봅니다.',
      },
      {
        type: 'box',
        title: '이번 신호',
        lines: [
          `종합 : ${STATUS_KO[v.overall]}`,
          `성실도 : ${STATUS_KO[v.imc]}`,
          `사회적 바람직성 : ${STATUS_KO[v.lie]}`,
          `비전형 응답 : ${STATUS_KO[v.infreq]}`,
          `일관성 : ${STATUS_KO[v.vrin]}`,
        ],
      },
    ]),
    page(4, '1장', '검사하던 날의 컨디션', [
      {
        type: 'p',
        text: '신호등이 살펴보기나 다시 확인이어도, 당신 인격이 무효가 된 것은 아닙니다. 배고픔, 수면, 평가받는 자리, 빨리 끝내고 싶은 마음이 답을 기울입니다. 아래는 그때를 떠올리며 체크하는 목록입니다. 해당하면 동그라미만 치면 됩니다.',
      },
      {
        type: 'checks',
        title: '응답 당시 점검',
        items: [
          '문항을 끝까지 읽고 골랐다.',
          '좋음 보이려고 실제보다 단정한 답을 고른 문장이 있다.',
          '매우 그렇다와 전혀 아니다를 번갈아 빠르게 눌렀다.',
          '서로 반대처럼 느껴지는 문장에 둘 다 세게 동의했다.',
          '피곤하거나 감정적으로 흔들린 시간에 이어 풀었다.',
        ],
      },
      {
        type: 'box',
        title: '다음 검사 전에',
        lines: [
          '물 한 컵과 10분의 여유를 두고 시작합니다.',
          '정답을 찾지 말고, 요즘 일주일에 가까운 나를 고릅니다.',
          '중간에 쉬어도 됩니다. 속도보다 읽기가 우선입니다.',
        ],
      },
    ]),
    page(5, '2장', '한눈에 보는 다섯 목소리', [
      {
        type: 'p',
        text: '이고그램의 다섯 자리는 인격의 등급이 아닙니다. 같은 사람 안에서 번갈아 나오는 역할입니다. 막대는 10~50점 범위의 이번 합계이며, 길다고 더 훌륭한 것이 아닙니다.',
      },
      {
        type: 'bars',
        title: '이번 합계',
        items: (['CP', 'NP', 'A', 'FC', 'AC'] as BookletScaleId[]).map((id) => ({
          label: SCALE_NAME[id],
          value: rawOf(profile, id),
          max: 50,
        })),
      },
      {
        type: 'p',
        text: '하늘과 주황으로 나뉘는 상담사용 그래프와 달리, 이 장은 합계만 보여 줍니다. 세부 긍정·부정 비율이 필요하면 상담자와 함께 상담사용 화면을 열어 확인하면 됩니다.',
      },
    ]),
    page(6, '2장', '큰 목소리와 조용한 목소리', [
      {
        type: 'p',
        text: `요즘 가장 자주 나오는 목소리는 ${SCALE_NAME[loud]} (${rawOf(profile, loud)}점)입니다. 일이 급하거나 관계가 흔들릴 때 이 목소리가 먼저 마이크를 잡습니다. 익숙해서 나 자신이라고 믿기 쉽지만, 역할 중 하나입니다.`,
      },
      {
        type: 'p',
        text: `가장 조용한 목소리는 ${SCALE_NAME[quiet]} (${rawOf(profile, quiet)}점)입니다. 없다는 뜻이 아닙니다. 바쁠 때 뒤로 물러나 있을 뿐입니다. 돌봄은 큰 목소리를 누르는 일이 아니라, 조용한 목소리에 하루 한 번 자리를 주는 일입니다.`,
      },
      {
        type: 'box',
        title: '오늘 저녁 한 질문',
        lines: [
          `큰 목소리에게: “너를 쉬게 하려면 무엇을 덜어 줄까?”`,
          `조용한 목소리에게: “10분만 나와도 된다면 무엇을 하고 싶니?”`,
        ],
      },
    ]),
    page(7, '2장', '나와 타인을 두는 좌표', [
      {
        type: 'p',
        text: `오케이그램은 나를 향한 시선과 타인을 향한 시선을 나눕니다. 이번 위치는 ${ok.position}에 가깝습니다. 자기긍정 ${ok.selfPlus}점, 자기부정 ${ok.selfMinus}점, 타인긍정 ${ok.otherPlus}점, 타인부정 ${ok.otherMinus}점입니다.`,
      },
      {
        type: 'p',
        text: '긍정 점수가 높다고 언제나 건강한 것은 아니고, 부정 점수가 있다고 차가운 사람도 아닙니다. 부정 점수는 경계와 현실 감각이 사는 자리이기도 합니다. 중요한 것은 한쪽만 크게 열려 다른 쪽이 닫히지 않았는지입니다.',
      },
      {
        type: 'bars',
        title: '오케이 합계',
        items: [
          { label: '자기긍정', value: ok.selfPlus, max: 50 },
          { label: '자기부정', value: ok.selfMinus, max: 50 },
          { label: '타인긍정', value: ok.otherPlus, max: 50 },
          { label: '타인부정', value: ok.otherMinus, max: 50 },
        ],
      },
    ]),
    ...(['CP', 'NP', 'A', 'FC', 'AC'] as BookletScaleId[]).map((id, index) => {
      const raw = rawOf(profile, id);
      const story = scaleStory(id, raw);
      return page(8 + index, '3장', SCALE_NAME[id], [
        { type: 'p', text: story.lack },
        { type: 'p', text: story.excess },
        {
          type: 'box',
          title: '상황별 한 줄',
          lines: [story.coach, '이 문장을 실패의 채점으로 쓰지 않습니다. 내일 한 번만 떠올리면 충분합니다.'],
        },
      ]);
    }),
    page(13, '4장', '나를 바라보는 시선', [
      {
        type: 'p',
        text:
          ok.selfPlus >= ok.selfMinus
            ? `자기긍정(${ok.selfPlus})이 자기부정(${ok.selfMinus})보다 앞에 있습니다. 나를 기본적으로 괜찮은 사람으로 두는 힘이 있습니다. 그 힘이 실수 후의 자책을 짧게 끝내게 돕습니다.`
            : `자기부정(${ok.selfMinus})이 자기긍정(${ok.selfPlus})보다 앞에 있습니다. 자신을 쉽게 의심하는 날이 많습니다. 그것은 성실함의 그늘일 수 있으나, 하루의 전부를 판결로 만들 필요는 없습니다.`,
      },
      {
        type: 'box',
        title: '나를 향한 짧은 문장',
        lines: [
          '“실수 하나를 내 전부로 부르지 않는다.”',
          '“오늘 지킨 작은 일을 저녁에 한 줄 적는다.”',
          '비교가 시작되면 휴대폰을 뒤집고 호흡을 넷까지 센다.',
        ],
      },
    ]),
    page(14, '4장', '타인과 경계', [
      {
        type: 'p',
        text:
          ok.otherPlus >= ok.otherMinus
            ? `타인긍정(${ok.otherPlus})이 타인부정(${ok.otherMinus})보다 큽니다. 사람을 기본적으로 신뢰하는 편입니다. 신뢰가 클수록 거절과 확인을 미루기 쉬우니, 경계는 차가움이 아니라 관계가 오래 가는 울타리입니다.`
            : `타인부정(${ok.otherMinus})이 타인긍정(${ok.otherPlus})보다 큽니다. 기대를 낮춰 실망을 줄이는 전략일 수 있습니다. 모두를 경계할 필요는 없고, 안전한 한 사람에게만 문을 조금 열어도 충분합니다.`,
      },
      {
        type: 'checks',
        title: '경계 연습',
        items: [
          '부탁의 기한을 내가 말할 수 있다.',
          '불편한 농담에 “그 말은 넘기 어렵다”고 말할 수 있다.',
          '도와준 뒤에 내 일정을 다시 적는다.',
          '거절 후에도 관계가 바로 끝나지 않는 경험을 한 번 모아 둔다.',
        ],
      },
    ]),
    page(15, '4장', '거리를 조절하는 연습', [
      {
        type: 'p',
        text: `${ok.position} 경향은 고정된 운명이 아닙니다. 회의, 가족, 혼자 있는 밤마다 거리가 달라집니다. 이번 주는 거리를 세 칸으로만 나눕니다. 가까이, 나란히, 한 걸음 뒤.`,
      },
      {
        type: 'box',
        title: '거리 조절 팁',
        lines: [
          '가까이: 안부와 구체적 도움을 한 가지.',
          '나란히: 충고 없이 상대 문장을 되풀이.',
          '한 걸음 뒤: 답장 시간을 내가 정하고 알린다.',
          '어느 칸이 정답인지는 없고, 오늘의 에너지에 맞는 칸을 고릅니다.',
        ],
      },
    ]),
    page(16, '5장', '스트레스가 올라올 때', [
      {
        type: 'p',
        text: `긴장이 올라오면 ${SCALE_NAME[loud]}가 먼저 커지기 쉽습니다. 그때 목표는 그 목소리를 없애는 것이 아니라, 10분 안에 몸을 현재로 되돌리는 것입니다.`,
      },
      {
        type: 'box',
        title: '올라오는 순간의 순서',
        lines: [
          '발바닥이 바닥에 닿았는지 확인합니다.',
          '숨을 넷에 들이쉬고 여섯에 내쉽니다. 세 번.',
          '생각 문장을 “사실”과 “해석”으로 한 줄씩 나눕니다.',
          '지금 할 수 있는 가장 작은 행동 하나만 고릅니다.',
        ],
      },
    ]),
    page(17, '5장', '상황별 3분 리셋', [
      {
        type: 'box',
        title: '업무 중',
        lines: [
          '모니터에서 눈을 떼고 먼 곳을 20초 봅니다.',
          '해야 할 일을 동사 하나로 적습니다. 예: 보낸다, 묻는다, 멈춘다.',
          '물 세 모금을 마시고 다시 앉습니다.',
        ],
      },
      {
        type: 'box',
        title: '사람과 있을 때',
        lines: [
          '대답 전에 상대의 마지막 단어를 속으로 반복합니다.',
          '어깨를 내리고 “잠깐 생각할게요”를 허용합니다.',
          '자리를 뜨기 어렵다면 화장실 3분을 리셋으로 씁니다.',
        ],
      },
      {
        type: 'box',
        title: '혼자 있을 때',
        lines: [
          '불을 하나 끄거나 창을 열어 감각을 바꿉니다.',
          '자책 문장이 나오면 그 문장 앞에 “지금 생각은”을 붙입니다.',
          '좋아하는 소리 3분만 듣고 끝냅니다. 무한 재생은 피합니다.',
        ],
      },
    ]),
    page(18, '5장', '2주 작은 행동 실험', [
      {
        type: 'p',
        text: `실험은 성격을 고치는 프로젝트가 아닙니다. ${SCALE_NAME[quiet]}를 하루 10분 초대하는 실험입니다. 실패해도 데이터가 됩니다. 아래 칸은 비워 두었으니 손으로 적습니다.`,
      },
      {
        type: 'write',
        title: '내가 고른 작은 행동',
        hint: '예: 저녁에 오늘 지킨 일 한 줄, 부탁 전에 10초 멈추기',
        rows: 2,
      },
      {
        type: 'write',
        title: '1주 차 메모',
        hint: '한 일, 느낀 몸, 다음에 조금 바꿀 점',
        rows: 4,
      },
    ]),
    page(19, '5장', '실천을 적는 자리', [
      {
        type: 'p',
        text: '2주 차에는 같은 행동을 유지하거나, 너무 컸다면 반으로 줄입니다. 줄이는 것도 돌봄입니다. 상담에 가져갈 문장은 제일 아래 칸에만 적어도 됩니다.',
      },
      {
        type: 'write',
        title: '2주 차 메모',
        hint: '유지한 것, 줄인 것, 사람에게 보인 변화',
        rows: 4,
      },
      {
        type: 'write',
        title: '상담에서 먼저 말하고 싶은 문장',
        hint: '한 문장이면 충분합니다.',
        rows: 2,
      },
    ]),
    page(20, '부록', '용어와 상담으로 잇기', [
      {
        type: 'box',
        title: '쉬운 용어',
        lines: [
          'CP 기준의 목소리. 책임과 비판이 같이 있습니다.',
          'NP 돌봄의 목소리. 따뜻함과 과보호가 같이 있습니다.',
          'A 현실의 목소리. 사실과 선택을 봅니다.',
          'FC 놀이의 목소리. 자유와 충동이 같이 있습니다.',
          'AC 맞추는 목소리. 협력과 눈치가 같이 있습니다.',
          '오케이 나와 타인을 괜찮은 사람으로 두는지의 시선입니다.',
          '타당도 답이 그날의 마음을 고르게 담았는지의 신호입니다.',
        ],
      },
      {
        type: 'p',
        text: '이 지도는 진단서가 아닙니다. 의료적 판단이나 법적 결정을 대신하지 않습니다. 점수보다 당신이 표시한 문장이 상담의 시작점입니다. 읽고 남은 감정을 아래 칸에 짧게 남겨도 좋습니다.',
      },
      {
        type: 'write',
        title: '나에게 남기는 메모',
        hint: '상담자에게 보여 주거나, 보여 주지 않아도 됩니다.',
        rows: 3,
      },
    ]),
  ];

  return { profile, pages };
}

import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';

export type ClientTherapyTermPopupContent = {
  term: string;
  purpose: string;
  steps: string[];
  sampleCases: string[];
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 예시 문장에서 클릭 가능한 치료 도구·방법 표기를 추출합니다. */
export function extractClientTherapyClickableTerms(line: string): string[] {
  const raw = line.replace(/^•\s*/, '').trim();
  const terms: string[] = [];

  for (const m of Array.from(raw.matchAll(/『([^』]+)』/g))) {
    const t = m[1].trim();
    if (t) terms.push(t);
  }

  let work = raw.replace(/『[^』]+』/g, ' ').replace(/\s+/g, ' ').trim();
  const deungAt = work.match(/(?:^|\s)등\s+/);

  if (deungAt && deungAt.index != null) {
    const head = work.slice(0, deungAt.index).trim();
    if (head.includes('·')) {
      for (const p of head.split('·')) {
        const t = p.trim();
        if (t) terms.push(t);
      }
    } else if (head) {
      terms.push(head);
    }
    const tail = work.slice(deungAt.index + deungAt[0].length).trim();
    const roChunk = tail.split(/\s*(?:으로|로)\s/)[0]?.trim() ?? '';
    if (roChunk.includes('·')) {
      for (const p of roChunk.split('·')) {
        const t = p.trim();
        if (t) terms.push(t);
      }
    } else if (roChunk && !/^FC\b/.test(roChunk) && !roChunk.includes('언어')) {
      terms.push(roChunk);
    }
    if (terms.length > 0) return Array.from(new Set(terms.filter(Boolean)));
  } else if (work.includes('·')) {
    const beforeRo = (work.split(/\s*(?:으로|로)\s/)[0] ?? work).replace(/[.。].*$/, '').trim();
    for (const p of beforeRo.split('·')) {
      const t = p.trim();
      if (t) terms.push(t);
    }
  } else {
    const roMatch = work.match(/^(.+?)(?:으로|로)\s/);
    if (roMatch?.[1]) {
      terms.push(roMatch[1].trim());
    } else {
      const clause = (work.split(/[.。]/)[0] ?? work).trim();
      if (clause) terms.push(clause);
    }
  }

  return Array.from(new Set(terms.filter(Boolean)));
}

export function segmentTitleWithTerms(
  title: string,
  terms: string[],
): Array<{ type: 'text' | 'term'; value: string }> {
  if (terms.length === 0) return [{ type: 'text', value: title }];
  const sorted = [...terms].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'g');
  const segments: Array<{ type: 'text' | 'term'; value: string }> = [];
  let last = 0;
  for (const match of Array.from(title.matchAll(pattern))) {
    const idx = match.index ?? 0;
    if (idx > last) segments.push({ type: 'text', value: title.slice(last, idx) });
    segments.push({ type: 'term', value: match[1] });
    last = idx + match[1].length;
  }
  if (last < title.length) segments.push({ type: 'text', value: title.slice(last) });
  return segments.length > 0 ? segments : [{ type: 'text', value: title }];
}

export function filterTermsPresentInText(text: string, terms: readonly string[]): string[] {
  return terms.filter((t) => text.includes(t));
}

function extractQuotedTherapyPhrases(lines: readonly string[]): string[] {
  const out: string[] = [];
  for (const line of lines) {
    for (const m of Array.from(line.matchAll(/『([^』]+)』/g))) {
      const t = m[1].trim();
      if (t) out.push(t);
    }
  }
  return out;
}

/** 상담 실천 목록(등·요법·플랜 등) 형태인지 — 일반 과제 문장과 구분 */
export function isMeasureStyleClientTopic(title: string): boolean {
  return /『|요법|플랜|스트로크|체험으로|연습으로|게임|농장 등|등\s+FC\b|등\s+유머|베개 두들기|의자요법|해설요법|두들기기/.test(
    title,
  );
}

const PROCEDURAL_TAIL =
  /(?:습니다|세요|합니다|봅니다|적습니다|립니다|됩니다|주세요|보세요|가져옵니다|확인합니다|정합니다|기록합니다|떠올립니다|공유합니다|체크합니다|덧붙여|적어)$/;

/** 치료명·놀이명 후보인지(진행 단계 설명 문장 제외) */
export function isTherapyToolTermCandidate(term: string): boolean {
  const t = term.trim();
  if (!t || t.length > 24) return false;
  if (/[。.!?]/.test(t)) return false;
  if (PROCEDURAL_TAIL.test(t)) return false;
  if (/^\d/.test(t)) return false;
  if (/^(감정|문제|목표|사실|반응|확인|기록|상담|면담|실천|연습 주제)$/.test(t)) return false;
  if (/한 줄|한 문장|한 단어|한 가지|한 명|한 번/.test(t) && !/요법|플랜|스트로크|체험/.test(t)) return false;
  return true;
}

type PopupSeed = Omit<ClientTherapyTermPopupContent, 'term'>;

const TERM_POPUPS: Record<string, PopupSeed> = {
  배꼽: {
    purpose: '호흡과 배 중심 감각으로 억눌린 웃음을 몸에서부터 되살리는 유머 연습입니다.',
    steps: [
      '편한 자세로 앉아 한 손을 배꼽 위에 올립니다.',
      '코로 4초 들이쉬며 배가 부풀고, 입으로 6초 내쉬며 배꼽 주변 근육을 가볍게 흔들어 봅니다.',
      '「배꼽이 웃는다」처럼 우스운 문장을 붙이며 30초간 웃음 표정만 연습합니다.',
      '억지로 소리 내지 않아도 되며, 입·눈가가 조금 풀렸는지 한 줄로 적습니다.',
    ],
    sampleCases: [
      '아침 세수 전 거울 앞에서 30초',
      '회의 전 긴장될 때 자리에 앉아 호흡 3회 후 시도',
      '가족과 「배꼽 웃음」 1분 챌린지',
    ],
  },
  내복: {
    purpose: '흔한 소재(내복)로 어색함을 줄이고, 가볍게 웃으며 FC 표현을 꺼내는 상상·말놀이입니다.',
    steps: [
      '「나의 내복이 주인공인 30초 단편」제목을 적습니다.',
      '내복이 하는 말·표정·사건을 아무렇게나 3문장으로 씁니다.',
      '혼자 속으로 읽거나, 안전한 상대에게 한 번 읽어 줍니다.',
      '웃음·부끄러움·편안함 중 어떤 감정이었는지 한 줄로 기록합니다.',
    ],
    sampleCases: [
      '겨울철 두꺼운 내복이 「오늘은 출근 거절」이라고 우기는 설정',
      '어린 시절 내복을 떠올리며 추억 1가지와 연결',
      '아이와 그림 내복 캐릭터 만들기 후 대사 붙이기',
    ],
  },
  '동물 농장': {
    purpose: '동물·농장 이미지로 자유 연상을 열어 즐거움·자발성을 자극합니다.',
    steps: [
      '눈을 감고 「내 마음의 동물 농장」을 1분간 떠올립니다.',
      '동물 1마리·소리·색·날씨를 각각 한 단어로 적습니다.',
      '그 장면에서 자신이 하는 행동을 한 문장으로 씁니다.',
      '상담 전까지 그 문장을 하루 한 번 읽어 봅니다.',
    ],
    sampleCases: [
      '돼지가 피아노 치는 농장',
      '비 오는 날 거북이가 우산 나눠 주는 장면',
      '아이와 좋아하는 동물 골라 각자 농장 이야기 나누기',
    ],
  },
  유머: {
    purpose: '상황을 가볍게 바라보는 연습으로 FC 긴장을 풀고 웃음 회복을 돕습니다.',
    steps: [
      '이번 주 가장 딱딱했던 상황 하나를 골랍니다.',
      '그 상황을 영화 제목·밈·과장된 한 줄 개그로 바꿔 적습니다.',
      '상대에게 말하기 어렵다면 메모·일기에만 남깁니다.',
      '시도 후 기분(0~10)을 적고, 다음에 쓸 수 있는 한 줄을 보관합니다.',
    ],
    sampleCases: [
      '지연된 회의 → 「기다림의 미학」 표지 만들기',
      '설거지 산 → 「접시 트레킹」 인스타 각',
      '동료와 안전한 농담 한 마디',
    ],
  },
  '상상 연습': {
    purpose: '머릿속으로 장면을 그려 즐거움·창의를 쓰는 FC 인지·상상 훈련입니다.',
    steps: [
      '편안한 호흡 3회 후, 원하는 장소(바다·카페 등)를 떠올립니다.',
      '보이는 것·소리·냄새를 각각 한 가지씩 적습니다.',
      '그 장면에서 웃을 만한 일이 생기도록 한 문장을 덧붙입니다.',
      '실천 후 실제 기분 변화를 한 줄로 기록합니다.',
    ],
    sampleCases: [
      '출근 전 2분 「바다 카페」 상상',
      '잠들기 전 오늘 하루를 만화 한 컷으로 재구성',
      '스트레스 상황 뒤 1분 「반전 엔딩」 상상',
    ],
  },
  '머리 기울이기': {
    purpose: '몸의 작은 움직임으로 고정된 태도를 풀고 호기심·장난기를 살리는 연습입니다.',
    steps: [
      '대화·혼자 생각할 때 의식적으로 머리를 살짝 기울입니다.',
      '「그렇군요, 더 듣고 싶어요」라는 느낌을 표정과 함께 맞춰 봅니다.',
      '하루 1번, 관심 있는 주제로 질문 하나를 덧붙입니다.',
      '상대 반응과 자신의 편안함을 한 줄씩 적습니다.',
    ],
    sampleCases: [
      '온라인 회의에서 고개 기울이며 「그 부분이 궁금해요」',
      '아이 이야기 들을 때 몸을 향해 약간 기울이기',
      '혼자 공부할 때 「왜?」 카드 한 장 적기',
    ],
  },
  '자유 연상': {
    purpose: '판단 없이 떠오르는 이미지·단어를 따라가며 FC 자발성을 키웁니다.',
    steps: [
      '3분 타이머를 맞추고 나온 단어·그림을 줄줄 적습니다.',
      '규칙: 문법·논리 무시, 비난 금지.',
      '끝난 뒤 그중 가장 재미있는 단어 1개를 고릅니다.',
      '그 단어로 일상 일을 비유하는 한 문장을 만듭니다.',
    ],
    sampleCases: [
      '구름 → 회의실 → 풍선 → 「오늘 안건은 풍선처럼 가볍게」',
      '커피 향에서 떠오른 여행지와 주말 계획 한 줄',
      '친구와 번갈아 단어 말하기 게임 5분',
    ],
  },
  동요: {
    purpose: '익숙한 리듬·가사로 억압된 감정을 부드럽게 표현하는 FC 연습입니다.',
    steps: [
      '어릴 때·자주 듣던 동요 하나를 고릅니다.',
      '혼자 작게 흥얼거리거나 박수만 탑니다.',
      '가사 중 마음에 닿는 한 줄을 적고, 오늘과 연결해 봅니다.',
      '부끄러움 정도와 기분 변화를 한 줄로 남깁니다.',
    ],
    sampleCases: [
      '출근길 이어폰 없이 한 소절만',
      '아이와 같이 부르며 놀이로 전환',
      '스트레스 날 샤워실에서 한 곡',
    ],
  },
  '신비 체험': {
    purpose: '일상에 작은 놀라움을 넣어 지루함을 깨고 자발적 관심을 살립니다.',
    steps: [
      '오늘 「처음 보는 색·소리·길」 하나를 정합니다.',
      '그것을 1분 관찰하고 3가지를 적습니다.',
      '「신기하다」「재미있다」 중 하나를 말하거나 메모합니다.',
      '같은 방식으로 이번 주 2번 더 반복합니다.',
    ],
    sampleCases: [
      '평소 지나치던 골목 벽화 관찰',
      '새로운 차 종류·간판 색 찾기',
      '창밖 구름 모양 스케치 1분',
    ],
  },
  '금지 해제': {
    purpose: '지나친 자기검열을 줄이고, 안전한 범위에서 즐거움·표현을 허용하는 연습입니다.',
    steps: [
      '스스로에게 한 가지 「오늘은 해도 된다」 규칙을 정합니다.',
      '규칙은 타인에게 해가 없는 수준으로 작게 잡습니다.',
      '실행한 뒤 죄책감이 있었는지 0~10으로 적습니다.',
      '다음 주에 규칙을 유지·조정할지 스스로에게 묻습니다.',
    ],
    sampleCases: [
      '디저트 하나 완전히 즐기기',
      '좋아하는 영상 15분 죄책감 없이 보기',
      '하고 싶었던 옷 입고 산책',
    ],
  },
  이벤트: {
    purpose: '즐거움을 미리 계획해 FC 에너지를 일상에 끌어들입니다.',
    steps: [
      '이번 주 30분짜리 작은 이벤트를 하나 적습니다.',
      '누구·언제·무엇을 할지 한 줄로 확정합니다.',
      '일정에 캘린더로 넣습니다.',
      '이벤트 후 「어떤 점이 달라졌는지」 한 줄 기록합니다.',
    ],
    sampleCases: [
      '친구와 산책·맛짐 한 곳',
      '혼자 미술관·서점 30분',
      '가족 보드게임 한 판',
    ],
  },
  '유머 플랜': {
    purpose: '웃음을 「즉흥」이 아닌 의도적으로 한 번 쓰도록 준비하는 연습입니다.',
    steps: [
      '이번 주에 쓸 가벼운 농담·밈·짤을 하나 고릅니다.',
      '쓸 상황(회식 전·가족 식사 등)을 정합니다.',
      '너무 길지 않게 한 문장으로 연습합니다.',
      '실제 사용 후 분위기·후회 여부를 적습니다.',
    ],
    sampleCases: [
      '가벼운 자기비하 유머 한 줄',
      '공통 관심사 밈 공유',
      '아이에게 맞춘 동물 흉내',
    ],
  },
  재미있네요: {
    purpose: '관심·호기심을 말로 표현해 FC를 관계 안에서 활성화합니다.',
    steps: [
      '상대 이야기 중 진짜 흥미로운 지점을 하나 고릅니다.',
      '「재미있네요, 그다음은 어땠어요?」처럼 짧게 말합니다.',
      '말투는 비꼼이 아닌 진심으로 맞춥니다.',
      '사용 후 상대 표정과 자신의 긴장도를 적습니다.',
    ],
    sampleCases: [
      '동료 취미 이야기에 한 번',
      '아이 학교 일들을 들을 때',
      '파트너의 새로운 시도에',
    ],
  },
  '함께 끼워 주세요': {
    purpose: '소외·수동 태도 대신 관계에 적극 참여하겠다는 FC 언어를 연습합니다.',
    steps: [
      '모임·대화에서 한 번 「나도 넣어 주세요」 상황을 상상합니다.',
      '부담 없는 표현으로 한 문장을 적습니다.',
      '적절한 자리에서 한 번 말하거나 메시지로 보냅니다.',
      '거절당해도 괜찮은지, 시도한 느낌을 기록합니다.',
    ],
    sampleCases: [
      '친구 약속 계획에 의견 한 마디',
      '팀 회의에서 역할 하나 요청',
      '가족 식사 메뉴에 내 의견 넣기',
    ],
  },
  '두 개의 의자요법': {
    purpose: '역할을 바꿔 말하며 상대 입장을 체험하고 CP·AC 균형을 돕습니다.',
    steps: [
      '의자 두 개를 마주 보게 놓고, A의자는 「나」, B의자는 「상대」로 둡니다.',
      'A에서 불만·걱정을 말한 뒤, B의자로 옮겨 앉아 상대 입장을 말합니다.',
      '다시 A로 돌아와 들은 내용을 한 줄 요약합니다.',
      '상담 전까지 한 번만 연습하고 느낀 점을 적습니다.',
    ],
    sampleCases: [
      '가족 갈등: 부모·자녀 역할 바꿔 말하기',
      '직장: 상사·나 의자',
      '혼자 쿠션 두 개로 축소 연습',
    ],
  },
  '5분 즐거움': {
    purpose: '짧은 즐거움을 일정에 넣어 FC를 과도하게 키우지 않고 유지합니다.',
    steps: [
      '영상·음악·산책·차 등 부담 없는 활동 하나를 고릅니다.',
      '이번 주 달력에 5분 블록을 둡니다.',
      '실행한 날 기분 변화를 한 줄 적습니다.',
      '다음 면담까지 1~2회 반복합니다.',
    ],
    sampleCases: [
      '점심 후 공원 5분 걷기',
      '좋아하는 노래 한 곡',
      '짧은 코미디 클립',
    ],
  },
};

function buildDefaultTermPopup(
  term: string,
  example: ClientTherapyExampleItem,
): ClientTherapyTermPopupContent {
  return {
    term,
    purpose: `「${term}」을(를) 중심으로, 아래 예시 과제와 연결해 실천합니다. ${example.playbook.purpose}`,
    steps: [
      `이번 주 「${term}」과(와) 연결해 시도할 상황을 한 줄로 정합니다.`,
      example.playbook.steps[1] ?? '실천 전 예상되는 어려움을 하나 적고 대안을 준비합니다.',
      example.playbook.steps[2] ?? '실천한 뒤 느낌·상대 반응을 한두 문장으로 기록합니다.',
      example.playbook.steps[3] ?? '다음 면담 때 바꿀 점이 있는지 스스로에게 묻습니다.',
    ],
    sampleCases: [
      `회사·학교: 「${term}」을 짧게 시도한 뒤 메모`,
      `가정: 가족과 함께 또는 혼자 10분 연습`,
      `혼자 일기: 「${term}」 후 기분 변화 한 줄`,
    ],
  };
}

export function resolveClientTherapyTermPopup(
  term: string,
  example: ClientTherapyExampleItem,
): ClientTherapyTermPopupContent {
  const seed = TERM_POPUPS[term];
  if (seed) return { term, ...seed };
  return buildDefaultTermPopup(term, example);
}

const THERAPY_TOOL_TERM_KEYS = (): string[] => Object.keys(TERM_POPUPS);

/** 예시에서 밑줄·팝업 대상이 될 치료명·놀이명·특수 기법만(일반 진행 문장 제외) */
export function collectClientTherapyTermsForExample(example: ClientTherapyExampleItem): string[] {
  const lines = [example.title, ...example.playbook.steps];
  const blob = lines.join('\n');
  const dictHits = THERAPY_TOOL_TERM_KEYS().filter((k) => blob.includes(k));
  const quoted = extractQuotedTherapyPhrases(lines).filter(isTherapyToolTermCandidate);

  let fromTitle: string[] = [];
  if (isMeasureStyleClientTopic(example.title)) {
    fromTitle = extractClientTherapyClickableTerms(example.title).filter(isTherapyToolTermCandidate);
  }

  return Array.from(new Set([...dictHits, ...quoted, ...fromTitle])).sort((a, b) => b.length - a.length);
}
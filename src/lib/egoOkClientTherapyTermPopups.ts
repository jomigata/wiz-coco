import {
  dedupeDialogueScenesPreserveOrder,
  isSimilarDialogueScene,
  pickDiverseDialogueScenes,
  CLIENT_THERAPY_SCENES_PER_TOPIC,
} from '@/lib/egoOkClientTherapyDialogueScene';
import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';
import {
  buildDefaultTermScenes,
  buildTopicTailoredDefaultScenes,
  TERM_POPUP_SCENES,
} from '@/lib/egoOkClientTherapyTermPopupScenes';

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
      '【아침 7~8시·혼자】세면대 거울 앞 1분: 한 손을 배꼽에 대고 코 4초·입 6초 호흡 3회 → 입꼴리만 살짝 올리며 「배꼽이 회의 대신 출석한다」를 속으로 2번 → 메모 「긴장 8→5, 표정이 덜 경직됨」',
      '【출근 직전·회의실/자리】발표 10분 전: 의자에 앉아 어깨 내리고 배꼽 호흡 2회 → 손가락으로 배꼽 주변을 가볍게 두드리며 20초 → 발표 첫 문장을 「오늘은 짧게 핵심만 말하겠습니다」로 시작 → 끝난 뒤 「숨 쉬기가 도움 됨」 한 줄',
      '【저녁·가족 2~3명】식사 후 소파 1분: 아이에게 「배꼽 웃음 게임」—서로 배에 손 대고 가장 우스운 표정 지어보기 → 웃음이 안 나와도 「입만 웃는 연습 OK」 → 일기 「가족과 1분, 어색함 6→3」',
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
      '【혼자·5분】노트 제목 「겨울 내복의 하루」: ①「오늘 출근은 내 몫이 아닙니다」②「주인님, 저 대신 누워 있을게요」③「대신 따뜻한 코코아를 요구합니다」—속으로 읽고 소리 내 읽기 중 편한 쪽 선택 → 「웃음·부끄러움 5/10」 적기',
      '【회상·10분】어릴 때 입던 내복 색·무늬 떠올리기 → 그날 있었던 일 3문장(장소·사람·감정) → 「그때의 나에게 내복이 해주고 싶었던 말」 1문장 작성 → 상담 때 읽어 줄 문장 하나 고르기',
      '【주말·아이와 15분】A4에 내복 캐릭터 그리기(이름 붙이기) → 말풍선에 대사 2개(예:「엄마, 오늘은 천천히 가요」「아빠, 농담 한 번만!」) → 아이에게 읽어 주고 서로 한 번 더 바꿔 쓰기 → 「관계가 가벼워짐」 한 줄',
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
      '【혼자·눈 감고 3분】「내 마음 동물 농장」: 돼지 바람개비·노란 헛간·피아노 소리 세 가지 적기 → 「나는 헛간 옆에서 춤추며 돼지 응원한다」 한 문장 → 일어난 뒤 그 문장을 하루 종일 휴대 메모에 두고 두 번 읽기',
      '【비 오는 날·산책 전 2분】상상 장면—거북이 우산·젖은 풀냄새·느린 발걸음 → 「오늘 내 속도는 거북이」를 출근길에 떠올리기 → 퇴근 후 「조급함 7→4」 기록',
      '【가족·10분】각자 좋아하는 동물 1마리 고름 → ①이름 ②하는 일 ③오늘 농장 날씨를 차례로 말하기 → 한 사람만 30초 이야기로 합치기(예:고양이 우유 농장에 비가 내리는 날) → 「웃음 나온 순간」 한 줄',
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
      '【회사·회의 30분 지연】채팅에 보낼 문장 초안: 「기다리시느라 고생 많으셨어요. 시작되면 핵심만 15분 안에 정리해 볼게요」—보내지 않아도 메모만 작성 후 「보냈다면 분위기가 어땠을까」 한 줄',
      '【집·설거지 20분】접시 더미를 보며 혼잣말·메모: 「오늘의 퀘스트: 접시 트레킹 — 보스전 남은 7접시」→ 설거지 끝나고 「기분 0~10」 기록 → 다음에 쓸 한 줄 개그 보관함에 추가',
      '【동료와 점심】안전한 농담: 「오늘 메뉴, 회사 운명을 가릴 것 같아요」처럼 과장 1문장 → 상대 표정·내 긴장(0~10) 적기 → 거절·냉소 반응이면 그만두고 「다음엔 짧게」 메모',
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
      '【출근 전·2분】눈 감고 「파란 바다 옆 카페」: 보이는 것(파도)·소리(컵 소리)·냄새(커피) 각 1단어 → 「갈매기가 내 타이틀을 외친다: 오늘은 한 가지만 잘하면 돼」 덧붙이기 → 눈 뜬 뒤 오늘 할 일 1가지만 적기',
      '【잠들기 전·5분】오늘 하루 만화 1컷 그리기(말풍선 1개): 좌절 장면 → 마지막 컷에 반전(작은 성공·웃음) → 사진 찍어 일기 앱에 「오늘의 엔딩: ○○」 캡션',
      '【갈등 직후·3분】화난 상황을 영화로 바꾸기—제목 「의외로 잘 넘어간 수요일」→ 주인공이 한 문장으로 사과/유머하는 장면 상상 → 실제 연락은 하지 않아도 「상상만으로 진정 6→4」 기록',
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
      '【온라인 회의】상대 설명 중 화면 보며 고개 살짝 기울이고 「그 부분이 궁금한데, ○○ 말씀이신가요?」 1문장만 → 끝난 뒤 「질문 부담 0~10」「분위기」 각 한 줄',
      '【저녁·아이 5분】아이가 학교 이야기할 때 무릎 쪽으로 몸 기울이고 눈 맞춤 → 「그다음은 어떻게 됐어?」 한 번 → 아이 표정·내 참을성(0~10) 메모',
      '【혼자·학습 5분】포스트잇에 「왜?」 3개만 적기(예:왜 화났을까/왜 피했을까/왜 나도 그랬을까) → 답은 완벽하지 않아도 1문장씩 → 상담 전 한 장 사진으로 가져가기',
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
      '【타이머 3분·혼자】노트에 줄줄 적기: 구름→회의실→풍선→…(규칙: 평가 금지) → 끝나면 가장 웃긴 단어 1개 고름 → 「오늘 안건은 풍선처럼 가볍게 한 가지만」을 팀 채팅 초안으로 작성(보내기는 선택)',
      '【커피 마실 때·2분】향을 맡으며 떠오른 단어·장소 적기 → 「이번 주말 30분은 ○○(여행지/공원) 상상여행」 한 줄 계획 → 달력에 넣고 실행 후 「기분 변화」 기록',
      '【친구와 통화 5분】「한 단어씩」게임—서로 단어 말하고 마지막 단어로 짧은 이야기 3문장 만들기 → 녹음/메모해 두고 다음 면담 때 하나 읽어 주기',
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
      '【출근길·엘리베이터 1분】이어폰 없이 어릴 적 동요 한 소절(예:「반짝반짝 작은 별」) 작게 흥얼 → 입술만 움직여도 OK → 도착 후 「부끄러움/기분」 0~10',
      '【저녁·아이와】아이가 좋아하는 동요 1곡 골라 박수 2절만 → 가사 중 한 줄을 오늘 일과 연결해 말하기(예:「오늘도 수고했어」) → 「아이 반응」 한 줄',
      '【스트레스 날·샤워 3분】물소리와 함께 익숙한 곡 1곡 통으로(소리 크지 않게) → 나온 뒤 「긴장 8→?」 적고, 마음에 닿은 가사 1줄 메모',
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
      '【산책 5분】평소 지나치던 골목 정하기 → 벽화/문 색·낙서·식물 3가지 관찰 후 메모 → 「신기하다/재미있다」 중 하나 말하기 → 사진 1장 찍어 일기에 붙이기',
      '【출퇴근길】「오늘 처음 보는 것」 찾기: 새 간판 색·차 종류·가게 이름 중 1개 → 메모 「○○(보라 간판)이 눈에 들어옴」→ 이번 주 같은 방식 2번 더',
      '【집·창가 1분】구름 모양 스케치 또는 3단어 설명(예:양·솜·느림) → 「오늘 기분과 비슷한 구름」 한 줄 → 상담 때 그림 또는 사진 보여 주기',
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
      '【금요일 저녁·혼자】규칙 「오늘은 디저트를 맛보는 데만 집중 OK」→ 케이크 1조각 천천히 5분 먹기 → 죄책감(0~10)·맛·기분 각 한 줄',
      '【토요일·15분】규칙 「죄책감 없이 웃긴 영상 15분」—타이머 맞추고 알람 울리면 멈추기 → 끝난 뒤 「시간 지킴/후회 여부」 기록',
      '【날씨 좋은 날·20분】평소 못 입었던 옷을 「오늘만 특별히」 입고 동네 산책 → 거울 셀카 1장·「기분 변화」 한 줄 → 타인 시선이 걱정되면 모자/선글라스로 범위 조정',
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
      '【수요일 18:30·친구 1명】캘린더 등록 「○○공원 30분 산책 + ○○빵집」—친구에게 초대 메시지 그대로 보내기 → 만난 뒤 「대화 주제 1개」「에너지 0~10」 적기',
      '【토요일 14:00·혼자】「미술관 또는 서점 30분」이벤트—들어가서 마음에 드는 작품/책 1개 사진·제목만 기록 → 나와서 「기분이 달라진 점」 3줄',
      '【일요일 저녁·가족】보드게임/카드 1판 규칙: 승패보다 웃음 1번 목표 → 끝나고 각자 「가장 재미있었던 순간」 한 마디 → 부모는 비평 없이 들어 주기만',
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
      '【회식 전·메모】한 문장 연습: 「저는 오늘도 열심히 먹으러 왔습니다」—거울 앞 3번 → 자리에서 분위기 봐서 1번만 사용 → 「후회/웃음」 기록',
      '【동료·카톡】둘 다 아는 드라마·스포츠 밈 1개 골라 「이 장면처럼 우리 팀도 버티면 됩니다ㅎ」+ 이미지 → 반응 이모지와 내 부담(0~10) 적기',
      '【아이와 식사】미리 골라 둔 동물 흉내 1개(토끼/사자)—밥 먹기 전 10초만 → 아이가 따라 하면 「함께 한 표정」 사진 → 「관계가 가벼워짐」 한 줄',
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
      '【점심·동료】취미 이야기 중 구체 한 점 집기 → 「와, 그거 재미있네요. 어떻게 시작하셨어요?」—비꼼 없이 톤 연습 → 대화 후 「상대 표정/내 긴장」 메모',
      '【아이 등교 후】「학교에서 뭐가 제일 재미있었어?」듣다가 한 가지 골라 「그건 진짜 재미있겠다, 그다음은?」→ 3분만 집중 대화 → 「아이 표정 변화」 기록',
      '【파트너】새 취미·도전 들을 때 「그 시도 자체가 재미있네요, 다음 단계는 뭐예요?」메시지 또는 대면 1문장 → 거절·무시받으면 대화는 멈추고 「시도한 것 자체」 한 줄',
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
      '【친구 단톡】약속 장소 논의 중 메시지 초안: 「저도 ○○ 쪽 괜찮아요. 시간은 6시가 편해요」—보내기 전 호흡 1회 → 보낸 뒤 「거절/무시 여부」「기분」 기록',
      '【팀 회의】마무리 전 1문장: 「이번 주 ○○ 자료 정리는 제가 도울게요. 목요일까지 괜찮을까요?」—실제 말하거나 메일로 → 부담(0~10) 적기',
      '【가족 저녁 메뉴】「이번엔 ○○도 먹고 싶은데, 괜찮을까요? 함께 끼워 주세요」—식탁에서 짧게 → 모임 후 「내 목소리 낸 느낌」 한 줄',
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
      '【집·20분】의자 A(나)·B(부모님): A에서 「요즘 ○○ 때문에 속상해요」→ B로 옮겨 「부모 입장에선 ○○가 걱정돼요」 1~2분 → A로 돌아와 「들은 것 한 줄 요약: …」노트 → 상담 전까지 1회만',
      '【직장 갈등 상상·15분】의자 A=나, B=상사—각 의자에서 3문장씩(사실·감정·바라는 점) → 마지막에 「상사에게 보낼 말 초안 1문장」(실제 발송은 선택)',
      '【혼자·10분】쿠션 2개 「나/상대」—스마트폰 녹음 켜고 의자 바꿔 말하기 → 들으며 상대가 자주 쓰는 표현 1개 적기 → 「공감 한 문장」만 적어 두기',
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
      '【평일 점심·5분】달력에 「12:40~12:45 공원 산책」블록 → 신발만 신고 한 블록 걷기 → 돌아와 「에너지 0~10」「다음 회의 전 기분」 한 줄',
      '【저녁·3분】좋아하는 노래 1곡—이동 중 또는 자리에서 눈 감고 1절만 → 가사 중 위로 한 줄 적기 → 이번 주 2번째 실행 날짜 정하기',
      '【야근 전·5분】미리 저장한 코미디 클립 1개(5분 이내)—웃음 나오면 「웃은 순간」 타임스탬프 메모, 안 나와도 「시도함」으로 기록',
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
    sampleCases: buildDefaultTermScenes(term, example.title),
  };
}

export type ClientTherapyDialogueTopicGroup = {
  topic: string;
  scenes: string[];
};

function pickPrimaryTherapyTerm(example: ClientTherapyExampleItem, terms: string[]): string {
  const blob = [example.title, ...example.playbook.steps].join('\n');
  let best = terms[0];
  let bestIdx = blob.indexOf(best);
  for (const t of terms) {
    const idx = blob.indexOf(t);
    if (idx >= 0 && (bestIdx < 0 || idx < bestIdx || (idx === bestIdx && t.length > best.length))) {
      best = t;
      bestIdx = idx;
    }
  }
  return best;
}

/** 주제별 고유 장면 — 용어가 여러 개면 용어마다 대표 1장면, 없으면 주제 해시 변형 */
export function buildScenesForPracticeTopic(example: ClientTherapyExampleItem): string[] {
  const terms = collectClientTherapyTermsForExample(example);
  const picked: string[] = [];

  if (terms.length === 0) {
    return pickDiverseDialogueScenes(buildTopicTailoredDefaultScenes(example.title), CLIENT_THERAPY_SCENES_PER_TOPIC);
  }

  if (terms.length === 1) {
    const cases = resolveClientTherapyTermPopup(terms[0], example).sampleCases;
    return pickDiverseDialogueScenes(
      dedupeDialogueScenesPreserveOrder(cases),
      CLIENT_THERAPY_SCENES_PER_TOPIC,
    );
  }

  for (const term of terms) {
    if (picked.length >= CLIENT_THERAPY_SCENES_PER_TOPIC) break;
    const cases = resolveClientTherapyTermPopup(term, example).sampleCases;
    const head = cases[0];
    if (head && !picked.some((p) => isSimilarDialogueScene(p, head))) picked.push(head);
  }

  const primary = pickPrimaryTherapyTerm(example, terms);
  const primaryCases = resolveClientTherapyTermPopup(primary, example).sampleCases;
  for (const scene of primaryCases) {
    if (picked.length >= CLIENT_THERAPY_SCENES_PER_TOPIC) break;
    if (picked.some((p) => isSimilarDialogueScene(p, scene))) continue;
    picked.push(scene);
  }

  const fallback = buildTopicTailoredDefaultScenes(example.title, primary);
  for (const scene of fallback) {
    if (picked.length >= CLIENT_THERAPY_SCENES_PER_TOPIC) break;
    if (picked.some((p) => isSimilarDialogueScene(p, scene))) continue;
    picked.push(scene);
  }

  return pickDiverseDialogueScenes(picked, CLIENT_THERAPY_SCENES_PER_TOPIC);
}

/** 예시 「진행 방법」 하단 — 과제 주제 하나에 서로 다른 장면 3가지 */
export function collectClientTherapyDialogueSceneTopics(
  example: ClientTherapyExampleItem,
): ClientTherapyDialogueTopicGroup[] {
  const scenes = buildScenesForPracticeTopic(example);
  if (scenes.length === 0) return [];
  return [{ topic: example.title, scenes }];
}

/** @internal 용어별 raw 장면 — topic 수집에만 사용 */
export function collectClientTherapyDialogueSceneGroups(
  example: ClientTherapyExampleItem,
): Array<{ term: string; scenes: string[] }> {
  const terms = collectClientTherapyTermsForExample(example);
  if (terms.length === 0) {
    return [{ term: example.title, scenes: buildDefaultTermScenes(example.title, example.title) }];
  }
  return terms.map((term) => ({
    term,
    scenes: dedupeDialogueScenesPreserveOrder(
      resolveClientTherapyTermPopup(term, example).sampleCases,
    ),
  }));
}

export function resolveClientTherapyTermPopup(
  term: string,
  example: ClientTherapyExampleItem,
): ClientTherapyTermPopupContent {
  const seed = TERM_POPUPS[term];
  if (seed) {
    return {
      term,
      ...seed,
      sampleCases: TERM_POPUP_SCENES[term] ?? seed.sampleCases,
    };
  }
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
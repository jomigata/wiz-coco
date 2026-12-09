import { plus243StageExponentGlyph, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type {
  BookletMark,
  BookletPageModel,
  BookletQuad,
  BookletScaleId,
  BookletValidityStatus,
  ClientBooklet,
  ClientBookletProfile,
} from '@/lib/egoOkClientBooklet/types';

const SHORT: Record<BookletScaleId, string> = {
  CP: '기준 CP',
  NP: '돌봄 NP',
  A: '현실 A',
  FC: '자유 FC',
  AC: '맞춤 AC',
};

const TONE: Record<BookletScaleId, BookletMark> = {
  CP: 'rose',
  NP: 'green',
  A: 'sky',
  FC: 'amber',
  AC: 'violet',
};

const STATUS_KO: Record<BookletValidityStatus, string> = {
  normal: '안정',
  caution: '살펴보기',
  invalid: '다시 확인',
};

const ORDER: BookletScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function scaleOf(profile: ClientBookletProfile, id: BookletScaleId) {
  const found = profile.scales.find((scale) => scale.id === id);
  return found ?? { id, raw: 0, positive: 0, negative: 0, level: 'C' as const };
}

function rawOf(profile: ClientBookletProfile, id: BookletScaleId): number {
  return scaleOf(profile, id).raw;
}

function shortNow(profile: ClientBookletProfile, id: BookletScaleId): string {
  const scale = scaleOf(profile, id);
  const plus = rawScoreToPlus243Tier(scale.raw);
  return `${scale.level} · ${plus.digitLabel} · ${scale.raw}점`;
}

function proLine(profile: ClientBookletProfile, id: BookletScaleId): string {
  const scale = scaleOf(profile, id);
  const plus = rawScoreToPlus243Tier(scale.raw);
  const total = Math.max(scale.positive + scale.negative, 1);
  const negPct = Math.round((scale.negative / total) * 100);
  return `${id} 합 ${scale.raw} · 243패턴 ${scale.level} · 243+ ${plus.digitLabel}(${plus.label}) · 긍정 ${scale.positive} / 부정 ${scale.negative} · 부정 ${negPct}%`;
}

function bandWord(raw: number): '큼' | '보통' | '작음' {
  if (raw >= 33) return '큼';
  if (raw <= 22) return '작음';
  return '보통';
}

function loudest(profile: ClientBookletProfile): BookletScaleId {
  return [...profile.scales].sort((a, b) => b.raw - a.raw)[0]?.id ?? 'A';
}

function quietest(profile: ClientBookletProfile): BookletScaleId {
  return [...profile.scales].sort((a, b) => a.raw - b.raw)[0]?.id ?? 'AC';
}

function quadOf(profile: ClientBookletProfile): BookletQuad {
  const selfOk = profile.ok.selfPlus >= profile.ok.selfMinus;
  const otherOk = profile.ok.otherPlus >= profile.ok.otherMinus;
  if (selfOk && otherOk) return 'pp';
  if (selfOk && !otherOk) return 'pn';
  if (!selfOk && otherOk) return 'np';
  return 'nn';
}

function coach(id: BookletScaleId, raw: number): string {
  const level = bandWord(raw);
  const lines: Record<BookletScaleId, Record<'큼' | '보통' | '작음', string>> = {
    CP: {
      큼: '기준이 선명합니다. 오늘은 지킬 규칙 하나만 남깁니다.',
      보통: '필요할 때 기준이 나옵니다. 급할 때만 말이 날카로운지 봅니다.',
      작음: '여유가 있습니다. 약속 하나는 시각까지 적습니다.',
    },
    NP: {
      큼: '돌봄이 큽니다. 돕기 전에 내 컨디션을 한 번 묻습니다.',
      보통: '따뜻함과 거리가 같이 있습니다. 이 균형을 유지합니다.',
      작음: '거리 두기가 먼저입니다. 가까운 사람에게 인정 한 문장만 보탭니다.',
    },
    A: {
      큼: '사실 정리가 빠릅니다. 결론 전에 원하는 것 한 줄을 적습니다.',
      보통: '생각과 감정을 오갈 수 있습니다. 정보 둘, 마음 하나로 결정합니다.',
      작음: '즉흥이 가볍습니다. 중요한 약속만 한 줄로 남깁니다.',
    },
    FC: {
      큼: '즐거움이 관계를 밝힙니다. 농담 전에 상대 표정을 봅니다.',
      보통: '재미와 절제가 같이 있습니다. 작은 즐거움 하나를 일정에 넣습니다.',
      작음: '신중합니다. 10분짜리 좋아하는 일을 사이에 넣습니다.',
    },
    AC: {
      큼: '맞추는 힘이 큽니다. “지금은 어렵다”를 속도 조절로 연습합니다.',
      보통: '협력과 의견이 같이 있습니다. 원하는 것을 한 문장으로 먼저 말합니다.',
      작음: '자기 속도를 지킵니다. 상대 문장을 한 번 되풀이해 줍니다.',
    },
  };
  return lines[id][level];
}

function page(no: number, chapter: string, title: string, blocks: BookletPageModel['blocks']): BookletPageModel {
  return { no, chapter, title, blocks };
}

const AXIS: Record<BookletScaleId, string> = {
  CP: 'CP/U−',
  NP: 'NP/U+',
  A: 'A',
  FC: 'FC/I+',
  AC: 'AC/I−',
};

const OK_MARK: Record<BookletScaleId, string | null> = {
  CP: 'U-',
  NP: 'U+',
  A: null,
  FC: 'I+',
  AC: 'I-',
};

const TRAIT: Record<BookletScaleId, { high: string; low: string }> = {
  CP: { high: '비판적.지배적', low: '느슨함' },
  NP: { high: '과보호.헌신적', low: '방임적' },
  A: { high: '기계적.현실적', low: '즉흥적' },
  FC: { high: '개구쟁이.개방적', low: '폐쇄적' },
  AC: { high: '자기비하.의존적', low: '독단적' },
};

const OK_TRAIT = {
  'U-': { high: '비판.통제', low: '온화.수용' },
  'U+': { high: '수용.신뢰', low: '거리.불신' },
  'I+': { high: '긍정.수용', low: '위축.회의' },
  'I-': { high: '부정.억압', low: '존중.당당' },
} as const;

type OkTraitId = keyof typeof OK_TRAIT;

const LEVEL_KO = { A: '높음', B: '보통', C: '낮음' } as const;

const VALIDITY_KO: Record<BookletValidityStatus, string> = {
  normal: '정상',
  caution: '주의',
  invalid: '무효',
};

function genderKo(gender: string): string {
  if (gender.includes('여')) return '여';
  if (gender.includes('남')) return '남';
  return gender || '-';
}

function plusMark(raw: number): { letter: 'A' | 'B' | 'C'; stage: number; token: string } {
  const tier = rawScoreToPlus243Tier(raw);
  const glyph = plus243StageExponentGlyph(tier.stage);
  const mark = glyph === 'plus' ? '+' : glyph === 'minus' ? '−' : '';
  return { letter: tier.letter, stage: tier.stage, token: `${tier.letter}${mark}` };
}

function glanceLabel(id: BookletScaleId, raw: number, okValue: number | null): string {
  const mark = OK_MARK[id];
  if (!mark || okValue == null) return `${id} (${raw})`;
  return `${id} / ${mark} (${raw} / ${okValue})`;
}

function bandNotes<T extends string>(
  rows: { id: T; letter: 'A' | 'B' | 'C' }[],
  trait: Record<T, { high: string; low: string }>,
): string {
  const high = rows.filter((row) => row.letter === 'A');
  const low = rows.filter((row) => row.letter === 'C');
  const parts: string[] = [];
  if (high.length) parts.push(high.map((row) => `${row.id} 높음: ${trait[row.id].high}`).join(' '));
  else parts.push('높은 척도는 없습니다.');
  if (low.length) parts.push(low.map((row) => `${row.id} 낮음: ${trait[row.id].low}`).join(' '));
  return parts.join(' ');
}

function glanceMind(profile: ClientBookletProfile): { strength: string; caution: string } {
  const rows = ORDER.map((id) => ({ id, ...plusMark(rawOf(profile, id)) }));
  const okRows: { id: OkTraitId; letter: 'A' | 'B' | 'C' }[] = (
    [
      ['U-', profile.ok.otherMinus],
      ['U+', profile.ok.otherPlus],
      ['I+', profile.ok.selfPlus],
      ['I-', profile.ok.selfMinus],
    ] as const
  ).map(([id, raw]) => ({ id, letter: plusMark(raw).letter }));
  return {
    strength: bandNotes(rows, TRAIT),
    caution: bandNotes(okRows, OK_TRAIT),
  };
}

function energyTitle(profile: ClientBookletProfile): string {
  const rows = ORDER.map((id) => ({
    id,
    raw: rawOf(profile, id),
    letter: rawScoreToPlus243Tier(rawOf(profile, id)).letter,
  }));
  const leads = rows
    .filter((row) => row.letter === 'A')
    .sort((a, b) => b.raw - a.raw || ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  if (leads.length > 0) return `${leads.map((row) => row.id).join('·')} 주도형(A)`;
  const lacks = rows
    .filter((row) => row.letter === 'C')
    .sort((a, b) => a.raw - b.raw || ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  if (lacks.length > 0) return `${lacks.map((row) => row.id).join('·')} 부족형(C)`;
  return '보통 에너지 사용(B)';
}

function egoBars(profile: ClientBookletProfile) {
  return ORDER.map((id) => ({
    label: SHORT[id],
    value: rawOf(profile, id),
    max: 50,
    tone: TONE[id],
  }));
}

export function buildClientBooklet(profile: ClientBookletProfile): ClientBooklet {
  const loud = loudest(profile);
  const quiet = quietest(profile);
  const v = profile.validity;
  const ok = profile.ok;
  const sorted = [...profile.scales].sort((a, b) => b.raw - a.raw);

  const title = energyTitle(profile);
  const mind = glanceMind(profile);
  const okByScale: Record<BookletScaleId, number | null> = {
    CP: ok.otherMinus,
    NP: ok.otherPlus,
    A: null,
    FC: ok.selfPlus,
    AC: ok.selfMinus,
  };

  const pages: BookletPageModel[] = [
    page(1, '표지', '한눈에 보는 내 마음', [
      {
        type: 'note',
        text: `이름 : ${profile.clientName} / 출생년도 : ${profile.birthYear ? `${profile.birthYear}년` : '-'} / 성별 : ${genderKo(profile.gender)} / 검사일 : ${profile.reportDate}`,
      },
      {
        type: 'glance',
        facts: [
          { label: '인생 태도', value: ok.position },
          { label: '타당도', value: VALIDITY_KO[v.overall], tone: v.overall },
        ],
        scores: ORDER.map((id) => {
          const raw = rawOf(profile, id);
          const plus = plusMark(raw);
          return {
            label: glanceLabel(id, raw, okByScale[id]),
            axis: AXIS[id],
            value: raw,
            band: plus.letter,
            energy: `이고그램 ${plus.stage}단계 - ${LEVEL_KO[plus.letter]}`,
            okValue: okByScale[id],
          };
        }),
        title,
      },
      {
        type: 'dual',
        clientTitle: '이고그램',
        counselorTitle: '오케이그램',
        client: mind.strength,
        counselor: mind.caution,
      },
    ]),
    page(2, '안내', '이 지도를 읽는 법', [
      { type: 'note', text: '99문항 중 90개는 마음과 관계, 9개는 응답이 고른지를 봅니다. 높은 막대가 더 훌륭한 것은 아닙니다.' },
      {
        type: 'stats',
        items: [
          { label: '막대', value: '길수록 이번 합이 큼' },
          { label: '신호등', value: '안정 · 살펴보기 · 다시 확인' },
          { label: '네 칸', value: '나와 타인을 두는 위치' },
          { label: '빈 줄', value: '손으로 적는 연습' },
        ],
      },
      {
        type: 'box',
        title: '속도',
        lines: ['하루 두 장이면 충분합니다.', '불편한 쪽은 접어 두고 편한 장부터 봅니다.', '상담에는 밑줄 대신 표시한 숫자만 가져가도 됩니다.'],
      },
    ]),
    page(3, '1장', '응답 신호등', [
      {
        type: 'note',
        text:
          v.overall === 'invalid'
            ? '답이 서로 어긋납니다. 인격이 무효인 것이 아니라, 이 지도로 결론을 내리기 전 다시 확인하는 신호입니다.'
            : v.overall === 'caution'
              ? '일부 답이 한쪽으로 기울었습니다. 틀린 답이 아니라, 긴장이나 잘 보이려는 마음이 섞였을 수 있습니다.'
              : '응답이 고르게 이어집니다. 아래 점수를 요즘의 마음 크기로 읽으면 됩니다.',
      },
      {
        type: 'lights',
        items: [
          { label: '종합', status: v.overall },
          { label: '성실도', status: v.imc },
          { label: '바람직성', status: v.lie },
          { label: '비전형', status: v.infreq },
          { label: '일관성', status: v.vrin },
        ],
      },
      {
        type: 'dual',
        client: '초록은 그대로 읽어도 됩니다. 노랑은 참고, 빨강은 결론을 미루고 컨디션을 먼저 봅니다.',
        counselor: `IMC ${STATUS_KO[v.imc]} · L ${v.lieScore}/15 (${STATUS_KO[v.lie]}, 11점 이상 방어 가능) · F ${v.infreqScore}/15 (${STATUS_KO[v.infreq]}, 9점 이상 과장·무작위 가능) · VRIN 불일치 ${v.vrinMismatch}쌍 (${STATUS_KO[v.vrin]}).`,
      },
    ]),
    page(4, '1장', '검사하던 날', [
      { type: 'note', text: '신호등이 노란불이어도 당신은 잘못된 사람이 아닙니다. 그날의 몸과 속도를 체크만 합니다.' },
      {
        type: 'checks',
        title: '해당하면 표시',
        items: [
          '문항을 끝까지 읽고 골랐다.',
          '실제보다 단정한 답을 고른 문장이 있다.',
          '매우 그렇다와 아니다를 빠르게 번갈아 눌렀다.',
          '반대처럼 느껴지는 문장에 둘 다 세게 동의했다.',
          '피곤하거나 흔들린 시간에 이어 풀었다.',
        ],
      },
    ]),
    page(5, '2장', '다섯 목소리 순위', [
      { type: 'note', text: '위가 요즘 자주 나오는 목소리입니다. 점수는 10~50 범위입니다.' },
      {
        type: 'hbars',
        items: sorted.map((scale) => ({
          label: SHORT[scale.id],
          value: scale.raw,
          max: 50,
          tone: TONE[scale.id],
        })),
      },
    ]),
    page(6, '2장', '큰 목소리 · 조용한 목소리', [
      {
        type: 'versus',
        leftLabel: `큼 ${SHORT[loud]}`,
        leftValue: rawOf(profile, loud),
        rightLabel: `작음 ${SHORT[quiet]}`,
        rightValue: rawOf(profile, quiet),
        max: 50,
        caption: '큰 목소리를 지우지 않습니다. 조용한 목소리에 하루 10분만 자리를 줍니다.',
      },
      {
        type: 'box',
        title: '오늘 저녁 한 질문',
        lines: [`${SHORT[loud]}에게: 무엇을 덜어 줄까?`, `${SHORT[quiet]}에게: 10분이면 무엇을 할까?`],
      },
    ]),
    page(7, '2장', '나와 타인, 네 칸', [
      { type: 'note', text: `이번 시선은 ${ok.position} 쪽에 가깝습니다. 색 칸이 지금 위치입니다.` },
      { type: 'quad', active: quadOf(profile) },
      {
        type: 'hbars',
        title: '오케이 합계',
        items: [
          { label: '자기긍정', value: ok.selfPlus, max: 50, tone: 'green' },
          { label: '자기부정', value: ok.selfMinus, max: 50, tone: 'rose' },
          { label: '타인긍정', value: ok.otherPlus, max: 50, tone: 'sky' },
          { label: '타인부정', value: ok.otherMinus, max: 50, tone: 'amber' },
        ],
      },
    ]),
    ...ORDER.map((id, index) => {
      const scale = scaleOf(profile, id);
      return page(8 + index, '3장', SHORT[id], [
        {
          type: 'meter',
          label: SHORT[id],
          value: scale.raw,
          max: 50,
          tone: TONE[id],
          caption: `${bandWord(scale.raw)} · ${coach(id, scale.raw)}`,
        },
        {
          type: 'stack',
          items: [{ label: id, positive: scale.positive, negative: scale.negative }],
        },
        {
          type: 'dual',
          client: `편한 동의 ${scale.positive}, 애쓰는 동의 ${scale.negative}입니다. 주황이 길면 그 마음이 힘을 많이 쓰는 중입니다.`,
          counselor: proLine(profile, id),
        },
      ]);
    }),
    page(13, '4장', '나를 향한 시선', [
      {
        type: 'versus',
        leftLabel: '자기긍정',
        leftValue: ok.selfPlus,
        rightLabel: '자기부정',
        rightValue: ok.selfMinus,
        max: 50,
        caption:
          ok.selfPlus >= ok.selfMinus
            ? '나를 기본적으로 괜찮은 쪽에 둡니다. 실수 하나를 내 전부로 부르지 않습니다.'
            : '자신을 의심하는 쪽이 앞에 있습니다. 오늘 지킨 작은 일 한 줄이면 충분합니다.',
      },
      {
        type: 'dual',
        client: '왼쪽 막대가 길면 나를 편하게 두고, 오른쪽이 길면 나를 자주 의심합니다.',
        counselor: `I+ ${ok.selfPlus} / I− ${ok.selfMinus} · 차 ${ok.selfPlus - ok.selfMinus} · 인생태도 ${ok.position}.`,
      },
    ]),
    page(14, '4장', '타인을 향한 시선', [
      {
        type: 'versus',
        leftLabel: '타인긍정',
        leftValue: ok.otherPlus,
        rightLabel: '타인부정',
        rightValue: ok.otherMinus,
        max: 50,
        caption:
          ok.otherPlus >= ok.otherMinus
            ? '사람을 신뢰하는 쪽이 큽니다. 경계는 차가움이 아니라 관계가 오래 가는 울타리입니다.'
            : '기대를 낮추는 쪽이 큽니다. 모두를 열 필요 없이, 안전한 한 사람에게만 문을 조금 엽니다.',
      },
      {
        type: 'dual',
        client: '신뢰가 커도 거절은 필요합니다. 경계는 관계를 끊는 일이 아닙니다.',
        counselor: `U+ ${ok.otherPlus} / U− ${ok.otherMinus} · 차 ${ok.otherPlus - ok.otherMinus}. 이고 CP(U−)·NP(U+)와 함께 대인 태도를 설명합니다.`,
      },
    ]),
    page(15, '4장', '거리 세 칸', [
      { type: 'note', text: '같은 시선도 자리마다 거리가 달라집니다. 오늘은 한 칸만 고릅니다.' },
      {
        type: 'stats',
        items: [
          { label: '가까이', value: '안부 한 가지' },
          { label: '나란히', value: '충고 없이 따라 말하기' },
          { label: '한 걸음 뒤', value: '답장 시간을 내가 정함' },
          { label: '이번 주', value: ok.position },
        ],
      },
    ]),
    page(16, '5장', '긴장이 올라올 때', [
      {
        type: 'meter',
        label: `먼저 커지는 목소리 ${SHORT[loud]}`,
        value: rawOf(profile, loud),
        max: 50,
        tone: TONE[loud],
        caption: '없애지 않습니다. 10분 안에 몸을 현재로 되돌리는 것이 목표입니다.',
      },
      {
        type: 'box',
        title: '순서',
        lines: ['발바닥이 바닥에 닿았는지 확인.', '숨 넷에 들이쉬고 여섯에 내쉬기, 세 번.', '사실 한 줄, 해석 한 줄.', '지금 할 수 있는 가장 작은 행동 하나.'],
      },
    ]),
    page(17, '5장', '3분 리셋', [
      { type: 'note', text: '상황마다 같은 3분입니다. 완벽하게 하지 않아도 됩니다.' },
      {
        type: 'stats',
        items: [
          { label: '업무', value: '먼 곳 20초 · 동사 하나' },
          { label: '사람', value: '마지막 말 반복 · 잠시 멈춤' },
          { label: '혼자', value: '창을 열고 생각 앞에 “지금 생각은”' },
          { label: '마침', value: '물 세 모금' },
        ],
      },
    ]),
    page(18, '5장', '2주 작은 실험', [
      {
        type: 'note',
        text: `${SHORT[quiet]}를 하루 10분 초대하는 실험입니다. 실패해도 기록이면 됩니다.`,
      },
      { type: 'write', title: '내가 고른 작은 행동', hint: '한 줄. 예: 부탁 전에 10초 멈추기', rows: 2 },
      { type: 'write', title: '1주 차', hint: '한 일 · 몸 · 다음에 줄일 점', rows: 3 },
    ]),
    page(19, '5장', '2주 차 기록', [
      { type: 'note', text: '같은 행동을 유지하거나 반으로 줄입니다. 줄이는 것도 돌봄입니다.' },
      { type: 'write', title: '2주 차', hint: '유지한 것 · 줄인 것', rows: 3 },
      { type: 'write', title: '상담에서 먼저 말할 문장', hint: '한 문장', rows: 2 },
    ]),
    page(20, '부록', '같이 보는 용어와 이번 결과', [
      {
        type: 'terms',
        rows: [
          { easy: '기준', pro: 'CP · 비판적 부모', now: shortNow(profile, 'CP') },
          { easy: '돌봄', pro: 'NP · 양육적 부모', now: shortNow(profile, 'NP') },
          { easy: '현실', pro: 'A · 성인', now: shortNow(profile, 'A') },
          { easy: '자유', pro: 'FC · 자유 아동', now: shortNow(profile, 'FC') },
          { easy: '맞춤', pro: 'AC · 순응 아동', now: shortNow(profile, 'AC') },
          { easy: '나와 타인', pro: '오케이그램 I± · U±', now: ok.position },
          {
            easy: '응답 태도',
            pro: 'IMC · L · F · VRIN',
            now: `L ${v.lieScore}/15 · F ${v.infreqScore}/15 · VRIN ${v.vrinMismatch}쌍`,
          },
        ],
      },
      {
        type: 'note',
        text: '이 지도는 진단서가 아닙니다. 상담의 시작은 점수보다, 두 분이 같은 칸을 가리키는 일입니다.',
      },
    ]),
  ];

  return { profile, pages };
}

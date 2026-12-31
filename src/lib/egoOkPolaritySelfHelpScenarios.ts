import type { ClientTherapyDialogueRole } from '@/lib/egoOkClientTherapyDialogueScene';
import type { EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { isPolarityMildOrBelow } from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoScaleId } from '@/lib/egoOkScoring';

type DialogueBeat = { role: ClientTherapyDialogueRole; text: string };

export type PolarityDailySceneScript = {
  context: string;
  lines: DialogueBeat[];
};

function defaultAlternativeLine(row: EgogramPolarityRow, clippedStep: string): string {
  const t = clippedStep.replace(/\s+/g, ' ').trim();
  if (t && !/^이번 주 /.test(t)) return t;
  if (row.band === 'within40') return '잘 썼던 긍정 말을 그대로 한 번 더 써 본다.';
  if (row.band === '41-45') return '오늘은 여기까지만 할게요. 내일 이어서 하면 돼요.';
  return row.remedies[0]?.replace(/세요\.?$/, '요.') ?? '한 번만 다르게 말해 볼게요.';
}

function polarityMildDailyScene(row: EgogramPolarityRow, altLine: string): PolarityDailySceneScript {
  return {
    context: '일상·짧게 기록하는 날',
    lines: [
      {
        role: '나레이션',
        text: `조용한 시간 5분. ${row.id}에서 부정이 더 커지기 전에 메모만 해 봅니다.`,
      },
      { role: '내담자', text: '(혼잣말) 이번 주에 부정 쪽으로 나갔던 장면 하나 떠올리기.' },
      { role: '내담자', text: '(메모장) 겉으로 한 말 / 속마음 — 각각 한 줄.' },
      { role: '내담자', text: `(메모장) 이번 주 지킬 한 줄: 「${altLine}」` },
      { role: '나레이션', text: '말로 꼭 하지 않아도 됩니다. 적어 두고 다음 상담에 가져가면 충분합니다.' },
    ],
  };
}

const POLARITY_ALERT_DAILY_SCRIPTS: Record<
  EgoScaleId,
  (altLine: string) => PolarityDailySceneScript
> = {
  CP: (altLine) => ({
    context: '직장·규칙이 걸리는 순간',
    lines: [
      { role: '나레이션', text: '동료가 실수를 보여 줍니다. CP 비판이 바로 올라오기 쉬운 순간입니다.' },
      { role: '상대자', text: '이 부분 규정이랑 다른데, 다시 확인해 주실 수 있을까요?' },
      { role: '내담자', text: '(속으로) 틀렸네. 지적해야 하나… 비판적 부모 목소리가 빨라진다.' },
      { role: '내담자', text: '(미리 적어 둔 대안 말) ' + altLine },
      { role: '나레이션', text: '말한 뒤 10초 호흡. “돕는 의도” 한 번만 떠올리고 다음 일로 넘어갑니다.' },
    ],
  }),
  NP: (altLine) => ({
    context: '가정·돌봄 요청이 온 날',
    lines: [
      { role: '나레이션', text: '거절하면 미안한 마음(NP)이 앞서는 전화가 옵니다.' },
      { role: '상대자', text: '이번 주말만 시간 내 줄 수 있어요? 정말 급해서요.' },
      { role: '내담자', text: '(속으로) 안 되는데… 또 맞춰야 하나.' },
      { role: '내담자', text: '(대안 말) ' + altLine },
      { role: '나레이션', text: '상대 반응과 내 죄책감(0~10)을 한 숫자만 떠올립니다. 완벽할 필요는 없습니다.' },
    ],
  }),
  A: (altLine) => ({
    context: '회의·판단만 하려는 순간',
    lines: [
      { role: '나레이션', text: '감정 얘기가 나오자 이성(A)만 앞세우려는 순간입니다.' },
      { role: '상대자', text: '요즘 좀 차갑게 느껴져요. 무슨 일 있어요?' },
      { role: '내담자', text: '(속으로) 감정은 복잡해… 그냥 해결만 하자.' },
      { role: '내담자', text: '(대안 말) ' + altLine },
      { role: '나레이션', text: '해결과 연결을 둘 다 잡았는지 스스로에게만 질문합니다.' },
    ],
  }),
  FC: (altLine) => ({
    context: '약속·즉흥 유혹이 온 날',
    lines: [
      { role: '나레이션', text: '즐거움(FC)이 앞서며 기존 약속을 밀려내기 쉬운 메시지가 옵니다.' },
      { role: '상대자', text: '오늘 바로 만나서 놀자! 일은 나중에 하면 되지 않아?' },
      { role: '내담자', text: '(속으로) 하고 싶다… 대충 미루자.' },
      { role: '내담자', text: '(10분 지연 후) ' + altLine },
      { role: '나레이션', text: '결정 전 타이머 10분을 켠 뒤 말합니다. 한 번만 지켜 보면 충분합니다.' },
    ],
  }),
  AC: (altLine) => ({
    context: '직장·짧게 시도하는 날',
    lines: [
      { role: '나레이션', text: '맞추라는 압박이 올 때, 순응하는 아이·내면 비판을 나누어 보는 연습입니다.' },
      { role: '상대자', text: '오늘 저녁만 대신 근무해 줄 수 있을까요? 이번만이에요.' },
      { role: '내담자', text: '(속으로) 또 나한테네… 안 하면 미안한데, 맞춰야 하나.' },
      { role: '내담자', text: '(미리 적어 둔 대안 말) ' + altLine },
      { role: '나레이션', text: '말한 직후 순응 아이 / 비판적 부모를 각각 한 단어로만 떠올립니다.' },
    ],
  }),
};

export function buildPolarityDailySceneScript(
  row: EgogramPolarityRow,
  clippedAlternativeStep: string,
): PolarityDailySceneScript {
  const altLine = defaultAlternativeLine(row, clippedAlternativeStep);
  if (isPolarityMildOrBelow(row.band)) {
    return polarityMildDailyScene(row, altLine);
  }
  return POLARITY_ALERT_DAILY_SCRIPTS[row.id](altLine);
}